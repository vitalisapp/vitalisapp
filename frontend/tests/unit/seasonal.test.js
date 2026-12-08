// Seasonal engine: pure logic with CONTROLLED dates (nothing reads the real clock).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  SEASONAL_EVENTS, SEASONAL_IDS, SEASONAL_MODES, ADMIN_PLACES, getSeasonalEvent,
} from "../../src/lib/seasonal/registry.js";
import {
  zonedParts, isInWindow, resolveDynamic, resolveEffective, normalizePreferences,
  msUntilNextMidnight, isPerformanceRoute, formatGreeting,
} from "../../src/lib/seasonal/resolver.js";

// Noon Manila on a given date (UTC+8, no DST) = 04:00Z the same day.
const manila = (y, m, d, h = 12, min = 0) => new Date(Date.UTC(y, m - 1, d, h - 8, min));
const idOn = (y, m, d) => resolveDynamic(manila(y, m, d))?.id ?? null;

describe("registry", () => {
  it("has exactly the six supported experiences", () => {
    assert.deepEqual([...SEASONAL_IDS].sort(), ["christmas", "halloween", "independence_day", "new_year", "summer", "valentines"]);
    assert.equal(SEASONAL_EVENTS.length, 6);
    assert.deepEqual([...SEASONAL_MODES], ["dynamic", "manual", "off"]);
  });
  it("ids match the backend allow-list (one source of truth across the stack)", () => {
    const src = fs.readFileSync(new URL("../../../backend/src/services/settings.service.js", import.meta.url), "utf8");
    const ids = [...src.match(/SEASONAL_IDS = \[([^\]]+)\]/)[1].matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
    assert.deepEqual([...ids].sort(), [...SEASONAL_IDS].sort());
    const modes = [...src.match(/SEASONAL_MODES = \[([^\]]+)\]/)[1].matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
    assert.deepEqual(modes, [...SEASONAL_MODES]);
  });
  it("every event has what the UI needs", () => {
    for (const e of SEASONAL_EVENTS) {
      assert.ok(e.name && e.greeting.title && e.greeting.text && e.effect && e.places.includes("logo"), e.id);
    }
  });
  it("admin workspaces only ever get the small logo accessory", () => {
    assert.deepEqual([...ADMIN_PLACES], ["logo"]);
  });
});

describe("dynamic resolution (Asia/Manila calendar)", () => {
  it("activates each event on its first and last day, and not outside", () => {
    const cases = [
      ["christmas", [[2026, 12, 1], [2026, 12, 31]], [[2026, 11, 30]]],
      ["new_year", [[2027, 1, 1], [2027, 1, 7]], [[2027, 1, 8]]],
      ["valentines", [[2027, 2, 1], [2027, 2, 14]], [[2027, 2, 15]]],
      ["summer", [[2027, 3, 1], [2027, 5, 31]], [[2027, 2, 28]]],
      ["independence_day", [[2027, 6, 12]], [[2027, 6, 11], [2027, 6, 13]]],
      ["halloween", [[2026, 10, 1], [2026, 10, 31]], [[2026, 9, 30], [2026, 11, 1]]],
    ];
    for (const [id, inside, outside] of cases) {
      for (const [y, m, d] of inside) assert.equal(idOn(y, m, d), id, `${id} ${y}-${m}-${d}`);
      for (const [y, m, d] of outside) assert.notEqual(idOn(y, m, d), id, `${id} not on ${y}-${m}-${d}`);
    }
  });
  it("returns the original appearance (null) in the gaps", () => {
    for (const [m, d] of [[1, 8], [1, 31], [2, 15], [2, 28], [6, 1], [6, 11], [6, 13], [9, 15], [11, 15]]) {
      assert.equal(idOn(2027, m, d), null, `${m}/${d}`);
    }
  });
  it("recurs every year", () => {
    for (const y of [2026, 2027, 2030, 2100]) assert.equal(idOn(y, 12, 25), "christmas");
  });
  it("handles the December to January transition", () => {
    assert.equal(idOn(2026, 12, 31), "christmas");
    assert.equal(idOn(2027, 1, 1), "new_year");
    // 23:59:59 Manila on Dec 31 vs 00:00:00 Manila on Jan 1
    assert.equal(resolveDynamic(new Date("2026-12-31T15:59:59Z")).id, "christmas");
    assert.equal(resolveDynamic(new Date("2026-12-31T16:00:00Z")).id, "new_year");
  });
  it("follows Manila, not the device timezone", () => {
    // 17:00Z Dec 31 is already Jan 1 in Manila, even though it is still Dec 31 in UTC / the Americas.
    assert.equal(resolveDynamic(new Date("2026-12-31T17:00:00Z")).id, "new_year");
    // 01:00Z Jun 12 is 09:00 Manila Jun 12; 15:59Z Jun 12 is still Jun 12; 16:00Z is Jun 13.
    assert.equal(resolveDynamic(new Date("2027-06-11T16:00:00Z")).id, "independence_day");
    assert.equal(resolveDynamic(new Date("2027-06-12T15:59:59Z")).id, "independence_day");
    assert.equal(resolveDynamic(new Date("2027-06-12T16:00:00Z")), null);
  });
  it("overlapping windows resolve by priority (deterministic)", () => {
    const events = [
      { id: "a", start: { month: 6, day: 1 }, end: { month: 6, day: 30 }, priority: 5 },
      { id: "b", start: { month: 6, day: 12 }, end: { month: 6, day: 12 }, priority: 20 },
    ];
    assert.equal(resolveDynamic(manila(2027, 6, 12), events).id, "b");
    assert.equal(resolveDynamic(manila(2027, 6, 13), events).id, "a");
  });
  it("supports a window that wraps over New Year", () => {
    const wrap = { start: { month: 12, day: 20 }, end: { month: 1, day: 5 } };
    assert.ok(isInWindow(wrap, 12, 25) && isInWindow(wrap, 1, 2));
    assert.ok(!isInWindow(wrap, 1, 6) && !isInWindow(wrap, 12, 19));
  });
  it("zonedParts reads the Manila calendar", () => {
    assert.deepEqual(zonedParts(new Date("2026-12-31T16:30:15Z")), { year: 2027, month: 1, day: 1, hour: 0, minute: 30, second: 15 });
  });
  it("tells the app when to re-check: next Manila midnight", () => {
    const ms = msUntilNextMidnight(new Date("2026-12-31T15:59:00Z")); // 23:59:00 Manila
    assert.ok(ms >= 60_000 && ms <= 62_000, String(ms));
    const full = msUntilNextMidnight(new Date("2026-12-31T16:00:00Z")); // 00:00:00 Manila
    assert.ok(full > 86_390_000 && full <= 86_401_000, String(full));
  });
});

describe("effective experience (modes)", () => {
  const dec = manila(2026, 12, 10);
  const jul = manila(2027, 7, 15);
  it("dynamic follows the calendar, and is the original look in no season", () => {
    assert.equal(resolveEffective({ mode: "dynamic" }, dec).event.id, "christmas");
    assert.equal(resolveEffective({ mode: "dynamic" }, jul).event, null);
  });
  it("manual overrides the calendar, any time of year (Christmas in July)", () => {
    const r = resolveEffective({ mode: "manual", manualId: "christmas" }, jul);
    assert.equal(r.event.id, "christmas");
    assert.equal(r.source, "manual");
    assert.equal(resolveEffective({ mode: "manual", manualId: "halloween" }, dec).event.id, "halloween");
  });
  it("off removes everything, even in season", () => {
    const r = resolveEffective({ mode: "off", manualId: "christmas" }, dec);
    assert.equal(r.event, null);
    assert.equal(r.source, "off");
  });
  it("Manual -> Dynamic -> Manual keeps the last pick", () => {
    const prefs = { mode: "manual", manualId: "summer", animations: true };
    assert.equal(resolveEffective({ ...prefs, mode: "dynamic" }, jul).event, null);
    assert.equal(resolveEffective({ ...prefs, mode: "manual" }, jul).event.id, "summer");
  });
  it("invalid or missing values fall back safely, never throw", () => {
    assert.equal(resolveEffective({ mode: "manual", manualId: "easter" }, dec).event.id, "christmas"); // -> calendar
    assert.equal(resolveEffective({ mode: "manual", manualId: null }, jul).event, null);
    assert.equal(resolveEffective({ mode: "party" }, dec).event, null); // unknown mode -> default (off)
    assert.equal(resolveEffective(null, jul).event, null);
  });
});

describe("normalizePreferences", () => {
  it("accepts server shape and cache shape", () => {
    assert.deepEqual(
      normalizePreferences({ seasonal_appearance_mode: "manual", seasonal_appearance_id: "summer", seasonal_animations_enabled: 0 }),
      { mode: "manual", manualId: "summer", animations: false },
    );
    assert.deepEqual(normalizePreferences({ mode: "off", manualId: "halloween", animations: true }), { mode: "off", manualId: "halloween", animations: true });
  });
  it("defaults: OFF (opt-in), no pick, animations on", () => {
    assert.deepEqual(normalizePreferences(undefined), { mode: "off", manualId: null, animations: true });
    assert.deepEqual(normalizePreferences({ seasonal_appearance_mode: "x", seasonal_appearance_id: "y" }), { mode: "off", manualId: null, animations: true });
  });
  it("by default nothing is decorated, even in season (no surprises until a user opts in)", () => {
    for (const d of [manila(2026, 12, 25), manila(2027, 1, 2), manila(2027, 6, 12), manila(2026, 10, 31)]) {
      assert.equal(resolveEffective(undefined, d).event, null);
      assert.equal(resolveEffective({}, d).source, "off");
    }
  });
});

describe("performance-sensitive routes", () => {
  it("flags tracking, camera, messenger and Photo-to-Macro routes", () => {
    for (const p of ["/activity-map", "/workouts", "/community", "/community/messages", "/meal-tracker"]) assert.ok(isPerformanceRoute(p), p);
  });
  it("leaves ordinary pages alone", () => {
    for (const p of ["/dashboard", "/profile", "/preferences", "/admin", "/login", "/", "/communityx"]) assert.ok(!isPerformanceRoute(p), p);
  });
});

describe("greetings", () => {
  it("fills in the Manila year", () => {
    const g = formatGreeting(getSeasonalEvent("new_year").greeting, new Date("2026-12-31T17:00:00Z"));
    assert.equal(g.title, "Happy New Year 2027!");
  });
});
