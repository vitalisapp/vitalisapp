// Pure-logic tests for notification deep-link resolution (no DOM, no deps).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeAppUrl,
  resolveNotificationDestination as resolve,
  readMessengerIntent,
  chatPath,
} from "../../src/features/user/Notifications/notificationNavigation.js";

describe("sanitizeAppUrl (open-redirect / injection guard)", () => {
  it("accepts known in-app routes and trims a trailing slash", () => {
    assert.equal(sanitizeAppUrl("/plans"), "/plans");
    assert.equal(sanitizeAppUrl("/community/messages/"), "/community/messages");
  });
  it("rejects off-site, protocol-relative, javascript:, backslash and control chars", () => {
    for (const bad of ["https://evil.com", "//evil.com", "javascript:alert(1)", "/\\evil.com", "/plans\n", "/a b", "", null, undefined, 42, "plans"]) {
      assert.equal(sanitizeAppUrl(bad), null, String(bad));
    }
  });
  it("rejects unknown routes (including admin and API paths)", () => {
    assert.equal(sanitizeAppUrl("/admin/users"), null);
    assert.equal(sanitizeAppUrl("/api/users"), null);
    assert.equal(sanitizeAppUrl("/does-not-exist"), null);
  });
  it("keeps only whitelisted, valid query params", () => {
    assert.equal(sanitizeAppUrl("/community/messages?with=12&x=1"), "/community/messages?with=12");
    assert.equal(sanitizeAppUrl("/community/messages?with=abc"), "/community/messages");
    assert.equal(sanitizeAppUrl("/community/messages?with=-3"), "/community/messages");
    assert.equal(sanitizeAppUrl("/community/messages?panel=requests"), "/community/messages?panel=requests");
    assert.equal(sanitizeAppUrl("/community/messages?panel=evil"), "/community/messages");
    assert.equal(sanitizeAppUrl("/plans?with=5"), "/plans");
  });
});

describe("resolveNotificationDestination", () => {
  it("message → the sender's chat", () => {
    assert.equal(resolve({ source: "message", related_type: "user", related_id: 7 }).to, "/community/messages?with=7");
  });
  it("message without related id: uses stored deep link, else the inbox", () => {
    assert.equal(resolve({ source: "message", url: "/community/messages?with=9" }).to, "/community/messages?with=9");
    assert.equal(resolve({ source: "message", url: "/community/messages" }).to, "/community/messages");
    assert.equal(resolve({ source: "message" }).to, "/community/messages");
  });
  it("ignores a forged related_id", () => {
    assert.equal(resolve({ source: "message", related_type: "user", related_id: "1; DROP" }).to, "/community/messages");
    assert.equal(resolve({ source: "message", related_type: "user", related_id: -1 }).to, "/community/messages");
  });
  it("friend request → requests panel; old rows pointing at the feed are corrected", () => {
    assert.equal(resolve({ source: "friend", url: "/community/messages?panel=requests" }).to, "/community/messages?panel=requests");
    assert.equal(resolve({ source: "friend", url: "/community" }).to, "/community/messages?panel=requests");
  });
  it("friend accepted → that friend's chat", () => {
    assert.equal(resolve({ source: "friend", url: "/community/messages?with=4" }).to, "/community/messages?with=4");
  });
  it("reminder, plan, auth map to existing pages", () => {
    assert.equal(resolve({ source: "reminder" }).to, "/dashboard");
    assert.equal(resolve({ source: "plan", url: "/plans" }).to, "/plans");
    assert.equal(resolve({ source: "auth" }).to, "/profile");
  });
  it("goal/progress and legacy category rows use the category fallback", () => {
    assert.equal(resolve({ category: "GOAL" }).to, "/dashboard");
    assert.equal(resolve({ category: "NUTRITION", source: "task" }).to, "/meal-tracker");
    assert.equal(resolve({ category: "TRAINING", source: "task" }).to, "/logs");
  });
  it("unknown source falls through to a valid stored url, then category", () => {
    assert.equal(resolve({ source: "future_type", url: "/plans" }).to, "/plans");
    assert.equal(resolve({ source: "future_type", url: "https://evil.com", category: "GOAL" }).to, "/dashboard");
  });
  it("has no destination for SYSTEM rows or junk, and never throws", () => {
    for (const n of [{ category: "SYSTEM" }, {}, null, undefined, "x", { source: "__proto__" }, { source: "constructor" }]) {
      assert.doesNotThrow(() => resolve(n));
    }
    assert.deepEqual(resolve({ category: "SYSTEM" }), { to: null, actionable: false });
    assert.equal(resolve({ source: "constructor" }).actionable, false);
  });
});

describe("messenger helpers", () => {
  it("readMessengerIntent only yields validated values", () => {
    assert.deepEqual(readMessengerIntent("?with=15"), { withId: 15, panel: null });
    assert.deepEqual(readMessengerIntent("?with=x"), { withId: null, panel: null });
    assert.deepEqual(readMessengerIntent("?panel=requests"), { withId: null, panel: "requests" });
    assert.deepEqual(readMessengerIntent(""), { withId: null, panel: null });
  });
  it("chatPath falls back to the inbox for bad ids", () => {
    assert.equal(chatPath(3), "/community/messages?with=3");
    assert.equal(chatPath("nope"), "/community/messages");
  });
});
