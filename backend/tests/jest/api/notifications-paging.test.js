// GET /api/notifications/history (cursor pagination, recent window, filters) and the read endpoints,
// over real HTTP against the *_test database.
const request = require("supertest");
const createApp = require("../../../src/app");
const { execute } = require("../helpers/db");
const { createUser, cleanupTrackedUsers } = require("../helpers/factories");
const { sessionCookie } = require("../helpers/auth");

const app = createApp();
afterEach(async () => { await cleanupTrackedUsers(); });

const pad = (n) => String(n).padStart(2, "0");
// created_at is stored in UTC. Build 'YYYY-MM-DD HH:MM:SS' from an instant.
const ts = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000);

async function seed(userId, rows) {
  for (const r of rows) {
    await execute(
      "INSERT INTO notifications (user_id, message, type, is_read, created_at, category) VALUES (?, ?, 'info', ?, ?, ?)",
      [userId, r.message, r.read ? 1 : 0, ts(r.at), r.category || "SYSTEM"],
    );
  }
}
const get = (cookie, qs = "") => request(app).get(`/api/notifications/history${qs}`).set("Cookie", cookie);

describe("notification history endpoint", () => {
  it("requires authentication", async () => {
    expect((await request(app).get("/api/notifications/history")).status).toBe(401);
    expect((await request(app).get("/api/notifications/unread-count")).status).toBe(401);
  });

  it("pages the full history 20 at a time without duplicates, ties included, and ends cleanly", async () => {
    const user = await createUser();
    const same = hoursAgo(30);
    const rows = [];
    for (let i = 0; i < 47; i++) rows.push({ message: `n${i}`, at: i < 10 ? same : hoursAgo(31 + i), read: i % 3 === 0 });
    await seed(user.id, rows);
    const cookie = sessionCookie(user);

    const seen = [];
    let cursor = null; let pages = 0; let first;
    do {
      const res = await get(cookie, `?limit=20${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`);
      expect(res.status).toBe(200);
      if (!cursor) first = res.body;
      else expect(res.body.count).toBeUndefined(); // load-more does not recount
      seen.push(...res.body.notifications.map((n) => n.id));
      cursor = res.body.nextCursor; pages += 1;
      expect(pages).toBeLessThan(10);
    } while (cursor);

    expect(first.notifications).toHaveLength(20);
    expect(first.hasMore).toBe(true);
    expect(first.count).toBe(47 - Math.ceil(47 / 3)); // authoritative unread, not the page's
    expect(pages).toBe(3);
    expect(seen).toHaveLength(47);
    expect(new Set(seen).size).toBe(47);
  });

  it("filters by read status in the query and the first page carries the account-wide unread count", async () => {
    const user = await createUser();
    await seed(user.id, Array.from({ length: 30 }, (_, i) => ({ message: `n${i}`, at: hoursAgo(i + 1), read: i < 12 })));
    const cookie = sessionCookie(user);
    const unread = await get(cookie, "?filter=unread&limit=50");
    expect(unread.body.notifications).toHaveLength(18);
    expect(unread.body.notifications.every((n) => n.is_read === false || n.is_read === 0)).toBe(true);
    expect(unread.body.count).toBe(18);
    const read = await get(cookie, "?filter=read&limit=50");
    expect(read.body.notifications).toHaveLength(12);
  });

  it("recent scope: Today + Yesterday only, max 10, no cursor, with the full window's unread count", async () => {
    const user = await createUser();
    const rows = [];
    for (let i = 0; i < 14; i++) rows.push({ message: `recent${i}`, at: hoursAgo(0.2 + i * 0.1) }); // all within the last ~2h: today (Manila)
    for (let i = 0; i < 6; i++) rows.push({ message: `old${i}`, at: hoursAgo(24 * 5 + i) });          // five days ago
    await seed(user.id, rows);
    const cookie = sessionCookie(user);
    const res = await get(cookie, "?scope=recent&limit=10");
    expect(res.status).toBe(200);
    expect(res.body.notifications).toHaveLength(10);
    expect(res.body.notifications.every((n) => n.message.startsWith("recent"))).toBe(true);
    expect(res.body.hasMore).toBe(true);
    expect(res.body.nextCursor).toBeNull();
    expect(res.body.count).toBe(20);
    expect(res.body.recentUnread).toBe(14);   // whole window, not just the 10 shown
    // older unread = 20 - 14 = 6, exactly the old rows
  });

  it("never returns another account's notifications, whatever the cursor says", async () => {
    const a = await createUser(); const b = await createUser();
    await seed(a.id, [{ message: "a-secret", at: hoursAgo(1) }, { message: "a-secret-2", at: hoursAgo(2) }]);
    await seed(b.id, [{ message: "b-own", at: hoursAgo(3) }]);
    const cookieA = sessionCookie(a); const cookieB = sessionCookie(b);
    const aPage = await get(cookieA, "?limit=1");
    const viaB = await get(cookieB, `?cursor=${encodeURIComponent(aPage.body.nextCursor)}`);
    expect(viaB.status).toBe(200);
    expect(viaB.body.notifications.map((n) => n.message)).not.toContain("a-secret");
    expect(viaB.body.notifications.map((n) => n.message)).not.toContain("a-secret-2");
    expect((await get(cookieB)).body.notifications.map((n) => n.message)).toEqual(["b-own"]);
  });

  it("rejects bad parameters with 400 and no internals", async () => {
    const cookie = sessionCookie(await createUser());
    for (const qs of ["?limit=0", "?limit=51", "?limit=abc", "?filter=bogus", "?scope=bogus", "?category=NOPE", "?cursor=!!!", `?cursor=${"a".repeat(300)}`, "?scope=recent&cursor=abc"]) {
      const res = await get(cookie, qs);
      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body)).not.toMatch(/prisma|mysql|stack|SELECT/i);
    }
  });

  it("a cursor that decodes to nonsense is a clean 400 INVALID_CURSOR", async () => {
    const cookie = sessionCookie(await createUser());
    const res = await get(cookie, `?cursor=${Buffer.from(JSON.stringify({ t: "x", id: 1 })).toString("base64url")}`);
    expect(res.status).toBe(400);
    expect(res.body.code).toBe("INVALID_CURSOR");
  });

  it("the legacy ?before=<id> contract still works", async () => {
    const user = await createUser();
    await seed(user.id, Array.from({ length: 5 }, (_, i) => ({ message: `n${i}`, at: hoursAgo(i + 1) })));
    const cookie = sessionCookie(user);
    const all = await get(cookie, "?limit=50");
    const ids = all.body.notifications.map((n) => n.id);
    const legacy = await get(cookie, `?before=${Math.max(...ids)}&limit=50`);
    expect(legacy.status).toBe(200);
    expect(legacy.body.notifications.every((n) => n.id < Math.max(...ids))).toBe(true);
  });
});

describe("read endpoints return the authoritative unread count", () => {
  it("mark-read returns the new total and cannot touch another user's row", async () => {
    const a = await createUser(); const b = await createUser();
    await seed(a.id, [{ message: "a1", at: hoursAgo(1) }, { message: "a2", at: hoursAgo(2) }, { message: "a3", at: hoursAgo(80) }]);
    await seed(b.id, [{ message: "b1", at: hoursAgo(1) }]);
    const cookieA = sessionCookie(a);
    const list = (await get(cookieA)).body.notifications;
    const mine = list.find((n) => n.message === "a1").id;
    const bRow = (await get(sessionCookie(b))).body.notifications[0].id;

    const ok = await request(app).put(`/api/notifications/${mine}/read`).set("Cookie", cookieA);
    expect(ok.status).toBe(200);
    expect(ok.body.count).toBe(2);
    const again = await request(app).put(`/api/notifications/${mine}/read`).set("Cookie", cookieA);
    expect(again.body.count).toBe(2); // idempotent: no double decrement

    const foreign = await request(app).put(`/api/notifications/${bRow}/read`).set("Cookie", cookieA);
    expect(foreign.status).toBe(404);
    expect((await get(sessionCookie(b))).body.count).toBe(1);
  });

  it("mark-all clears every unread notification, including old ones, and returns 0", async () => {
    const user = await createUser();
    await seed(user.id, [{ message: "new", at: hoursAgo(1) }, { message: "ancient", at: hoursAgo(24 * 200) }]);
    const cookie = sessionCookie(user);
    const res = await request(app).put(`/api/notifications/read-all/${user.id}`).set("Cookie", cookie);
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(0);
    expect((await get(cookie)).body.count).toBe(0);
    const other = await createUser();
    const forbidden = await request(app).put(`/api/notifications/read-all/${other.id}`).set("Cookie", cookie);
    expect(forbidden.status).toBe(403);
  });

  it("unread-count endpoint matches the history count", async () => {
    const user = await createUser();
    await seed(user.id, [{ message: "x", at: hoursAgo(1) }, { message: "y", at: hoursAgo(500), read: true }]);
    const cookie = sessionCookie(user);
    const res = await request(app).get("/api/notifications/unread-count").set("Cookie", cookie);
    expect(res.body.count).toBe(1);
  });
});
