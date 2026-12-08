// Pure-logic tests for notification deep-link resolution (no DOM, no deps).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeAppUrl,
  resolveNotificationDestination as resolve,
  readMessengerIntent,
  chatPath,
  senderNameOf,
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

describe("legacy message notifications (no sender id)", () => {
  it("extracts the sender name from the saved text", () => {
    assert.equal(senderNameOf({ message: "User5: are we still on for 6?" }), "User5");
    assert.equal(senderNameOf({ message: "Jo Ann Lee: hi: there" }), "Jo Ann Lee");
    for (const m of ["no prefix here", ": starts with colon", "", null, undefined, `${"x".repeat(80)}: too long`]) {
      assert.equal(senderNameOf({ message: m }), null, String(m));
    }
  });
  it("adds a senderName hint only when the row has no sender id", () => {
    const legacy = resolve({ source: "message", url: "/community/messages", message: "User5: hey" });
    assert.equal(legacy.to, "/community/messages");
    assert.equal(legacy.senderName, "User5");
    const modern = resolve({ source: "message", related_type: "user", related_id: 5, message: "User5: hey" });
    assert.equal(modern.to, "/community/messages?with=5");
    assert.equal("senderName" in modern, false);
    const withLink = resolve({ source: "message", url: "/community/messages?with=5", message: "User5: hey" });
    assert.equal("senderName" in withLink, false);
    assert.equal("senderName" in resolve({ source: "reminder", message: "Plan: today" }), false);
  });
});

describe("admin console (no Messenger / Community)", () => {
  const admin = { admin: true };
  it("social notifications are read in place, never routed to /community", () => {
    assert.deepEqual(resolve({ source: "message", related_type: "user", related_id: 7 }, admin), { to: null, actionable: false });
    assert.deepEqual(resolve({ source: "friend" }, admin), { to: null, actionable: false });
    assert.deepEqual(resolve({ category: "SOCIAL" }, admin), { to: null, actionable: false });
    assert.deepEqual(resolve({ url: "/community/messages?with=3" }, admin), { to: null, actionable: false });
  });
  it("non-social notifications still navigate for admins", () => {
    assert.equal(resolve({ source: "auth" }, admin).to, "/profile");
  });
  it("members are unaffected", () => {
    assert.equal(resolve({ source: "friend" }).to, "/community/messages?panel=requests");
    assert.equal(resolve({ source: "message", related_type: "user", related_id: 7 }, { admin: false }).to, "/community/messages?with=7");
  });
});
