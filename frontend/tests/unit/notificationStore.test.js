// Notification store: pagination, de-duplication, unread-count integrity, live events, request counts.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createNotificationStore } from '../../src/stores/createNotificationStore.js';
import { inRecentWindow, mergeById, matchesFilters, normalizeNotification } from '../../src/features/user/Notifications/notificationModel.js';

const iso = (minutesAgo) => new Date(Date.now() - minutesAgo * 60000).toISOString();
const row = (id, over = {}) => ({ id, message: 'm' + id, type: 'info', category: 'SYSTEM', is_read: false, created_at: iso(id), ...over });

/** Fake transport: `routes` maps a path test to a handler; every call is recorded. */
function fakeApi(routes) {
  const calls = [];
  const find = (path) => routes.find(([re]) => re.test(path))?.[1];
  const run = async (method, path) => {
    calls.push(`${method} ${path}`);
    const h = find(path);
    if (!h) throw new Error('no route for ' + path);
    return h(path);
  };
  return { calls, get: (p) => run('GET', p), put: (p) => run('PUT', p) };
}
const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };
const newStore = (api, uid = 1) => { const s = createNotificationStore(api); s.getState().setUser(uid); return s; };

describe('notificationModel', () => {
  it('Today and Yesterday are calendar days in Asia/Manila, not the last 48 hours', () => {
    const now = new Date('2026-12-08T07:00:00Z'); // Dec 8 15:00 Manila
    assert.equal(inRecentWindow({ created_at: '2026-12-06T16:00:00Z' }, now), true);   // Dec 7 00:00 Manila
    assert.equal(inRecentWindow({ created_at: '2026-12-06T15:59:59Z' }, now), false);  // Dec 6 23:59:59 Manila
    assert.equal(inRecentWindow({ created_at: '2026-12-08T06:59:00Z' }, now), true);
  });
  it('a 23:59 notification stops being recent after local midnight rolls the window', () => {
    const n = { created_at: '2026-12-06T15:59:00Z' }; // Dec 6 23:59 Manila
    assert.equal(inRecentWindow(n, new Date('2026-12-07T15:00:00Z')), true);   // Dec 7 23:00 Manila: yesterday
    assert.equal(inRecentWindow(n, new Date('2026-12-07T16:01:00Z')), false);  // Dec 8 00:01 Manila: 2 days ago
  });
  it('handles month and year rollover', () => {
    const now = new Date('2026-12-31T17:00:00Z'); // Jan 1 2027 01:00 Manila
    assert.equal(inRecentWindow({ created_at: '2026-12-31T05:00:00Z' }, now), true);  // Dec 31 13:00 Manila = yesterday
    assert.equal(inRecentWindow({ created_at: '2026-12-30T05:00:00Z' }, now), false);
  });
  it('mergeById never duplicates and keeps newer field values', () => {
    const out = mergeById([row(1), row(2)], [row(2, { is_read: true }), row(3)]);
    assert.deepEqual(out.map((n) => n.id), [1, 2, 3]);
    assert.equal(out[1].is_read, true);
  });
  it('mergeById sorted mode keeps newest-first with id tie-break', () => {
    const t = iso(5);
    const out = mergeById([row(5, { created_at: t })], [row(9, { created_at: t }), row(1, { created_at: iso(0) })], 'sorted');
    assert.deepEqual(out.map((n) => n.id), [1, 9, 5]);
  });
  it('normalizeNotification fills live-payload gaps and rejects junk', () => {
    const n = normalizeNotification({ id: '12', message: 'x' });
    assert.equal(n.id, 12); assert.equal(n.is_read, false); assert.ok(Date.parse(n.created_at));
    assert.equal(normalizeNotification({ message: 'no id' }), null);
    assert.equal(normalizeNotification({ id: -1 }), null);
  });
  it('matchesFilters applies status and category', () => {
    assert.equal(matchesFilters(row(1, { is_read: true }), { status: 'unread' }), false);
    assert.equal(matchesFilters(row(1), { status: 'unread', category: 'SYSTEM' }), true);
    assert.equal(matchesFilters(row(1), { status: 'all', category: 'SOCIAL' }), false);
  });
});

describe('recent (header modal)', () => {
  it('asks the server for scope=recent&limit=10 and takes the authoritative counts', async () => {
    const api = fakeApi([[/scope=recent/, () => ({ notifications: [row(1), row(2)], count: 20, recentUnread: 5 })]]);
    const s = newStore(api);
    await s.getState().loadRecent();
    assert.deepEqual(api.calls, ['GET /api/notifications/history?scope=recent&limit=10']);
    assert.equal(s.getState().unread, 20);       // 20 even though only 2 rows are loaded
    assert.equal(s.getState().recentUnread, 5);
    assert.equal(s.getState().recent.all.items.length, 2);
  });
  it('the unread tab is fetched on the server (filter=unread), not filtered from the 10', async () => {
    const api = fakeApi([[/filter=unread/, () => ({ notifications: [row(3)], count: 7, recentUnread: 4 })]]);
    const s = newStore(api);
    await s.getState().loadRecent({ status: 'unread' });
    assert.match(api.calls[0], /scope=recent&limit=10&filter=unread/);
  });
  it('reopening the modal makes no request while the cache is fresh; force does', async () => {
    const api = fakeApi([[/scope=recent/, () => ({ notifications: [row(1)], count: 1, recentUnread: 1 })]]);
    const s = newStore(api);
    await s.getState().loadRecent();
    await s.getState().loadRecent();
    await s.getState().loadRecent();
    assert.equal(api.calls.length, 1);
    await s.getState().loadRecent({ force: true });
    assert.equal(api.calls.length, 2);
  });
  it('concurrent opens share one request', async () => {
    const d = deferred();
    const api = fakeApi([[/scope=recent/, () => d.promise]]);
    const s = newStore(api);
    const a = s.getState().loadRecent(); const b = s.getState().loadRecent();
    d.resolve({ notifications: [], count: 0, recentUnread: 0 });
    await Promise.all([a, b]);
    assert.equal(api.calls.length, 1);
  });
});

describe('history (Notifications page)', () => {
  const page1 = { notifications: Array.from({ length: 20 }, (_, i) => row(100 - i)), count: 55, nextCursor: 'c1', hasMore: true };
  const page2 = { notifications: Array.from({ length: 20 }, (_, i) => row(80 - i)), nextCursor: 'c2', hasMore: true };
  const page3 = { notifications: [row(60), row(59)], nextCursor: null, hasMore: false };
  const routes = () => [[/cursor=c2/, () => page3], [/cursor=c1/, () => page2], [/history\?limit=20/, () => page1]];

  it('first page is 20, Load More appends the next 20 with the cursor, ends at the last page', async () => {
    const api = fakeApi(routes());
    const s = newStore(api);
    await s.getState().loadHistory();
    assert.equal(s.getState().history.items.length, 20);
    assert.equal(s.getState().unread, 55);
    await s.getState().loadMore();
    assert.equal(s.getState().history.items.length, 40);
    await s.getState().loadMore();
    assert.equal(s.getState().history.items.length, 42);
    assert.equal(s.getState().history.hasMore, false);
    await s.getState().loadMore(); // nothing left: no request
    assert.equal(api.calls.length, 3);
    assert.match(api.calls[1], /cursor=c1/);
    const ids = s.getState().history.items.map((n) => n.id);
    assert.equal(new Set(ids).size, ids.length);
  });
  it('rapid Load More clicks make exactly one request', async () => {
    const d = deferred();
    const api = fakeApi([[/cursor=c1/, () => d.promise], [/history\?limit=20/, () => page1]]);
    const s = newStore(api);
    await s.getState().loadHistory();
    const clicks = [s.getState().loadMore(), s.getState().loadMore(), s.getState().loadMore()];
    assert.equal(s.getState().history.loadingMore, true);
    d.resolve(page2);
    await Promise.all(clicks);
    assert.equal(api.calls.filter((c) => c.includes('cursor=c1')).length, 1);
    assert.equal(s.getState().history.items.length, 40);
  });
  it('an overlapping page is merged without duplicates', async () => {
    const dup = { notifications: [row(81), row(80), row(100)], nextCursor: null, hasMore: false }; // 100 already loaded
    const api = fakeApi([[/cursor=c1/, () => dup], [/history\?limit=20/, () => page1]]);
    const s = newStore(api);
    await s.getState().loadHistory();
    await s.getState().loadMore();
    const ids = s.getState().history.items.map((n) => n.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(ids.length, 21); // 100 and 81 were already loaded; only 80 is new
  });
  it('filters are sent to the server and reset the cursor', async () => {
    const api = fakeApi([[/filter=unread&category=SOCIAL/, () => ({ notifications: [row(7, { category: 'SOCIAL' })], count: 3, nextCursor: null, hasMore: false })], ...routes()]);
    const s = newStore(api);
    await s.getState().loadHistory();
    await s.getState().loadHistory({ status: 'unread', category: 'SOCIAL' });
    assert.match(api.calls[1], /history\?limit=20&filter=unread&category=SOCIAL$/);
    assert.equal(s.getState().history.nextCursor, null);
    assert.deepEqual(s.getState().history.items.map((n) => n.id), [7]);
  });
  it('a slow response for an old filter cannot overwrite the new filter', async () => {
    const slow = deferred();
    const api = fakeApi([[/filter=unread/, () => slow.promise], [/history\?limit=20$/, () => page1]]);
    const s = newStore(api);
    const first = s.getState().loadHistory({ status: 'unread', category: 'ALL' });
    await s.getState().loadHistory({ status: 'all', category: 'ALL' });
    slow.resolve({ notifications: [row(999)], count: 1, nextCursor: null, hasMore: false });
    await first;
    assert.equal(s.getState().history.items.length, 20);
    assert.equal(s.getState().history.items.some((n) => n.id === 999), false);
  });
  it('Load More result is discarded if the filter changed while it was in flight', async () => {
    const d = deferred();
    const api = fakeApi([[/cursor=c1/, () => d.promise], [/filter=read/, () => ({ notifications: [row(5, { is_read: true })], count: 1, nextCursor: null, hasMore: false })], [/history\?limit=20$/, () => page1]]);
    const s = newStore(api);
    await s.getState().loadHistory();
    const more = s.getState().loadMore();
    await s.getState().loadHistory({ status: 'read', category: 'ALL' });
    d.resolve(page2);
    await more;
    assert.deepEqual(s.getState().history.items.map((n) => n.id), [5]);
  });
  it('an invalid cursor restarts from the newest page instead of failing', async () => {
    let first = true;
    const api = fakeApi([
      [/cursor=c1/, () => { const e = new Error('bad'); e.code = 'INVALID_CURSOR'; throw e; }],
      [/history\?limit=20$/, () => { const r = first ? page1 : { ...page1, nextCursor: null, hasMore: false }; first = false; return r; }],
    ]);
    const s = newStore(api);
    await s.getState().loadHistory();
    await s.getState().loadMore();
    assert.equal(s.getState().history.status, 'ready');
    assert.equal(s.getState().history.hasMore, false);
    assert.equal(api.calls.filter((c) => c.endsWith('limit=20')).length, 2);
  });
  it('a failed Load More keeps what is loaded and allows a retry', async () => {
    let fail = true;
    const api = fakeApi([[/cursor=c1/, () => { if (fail) throw new Error('net'); return page2; }], [/history\?limit=20$/, () => page1]]);
    const s = newStore(api);
    await s.getState().loadHistory();
    await s.getState().loadMore();
    assert.equal(s.getState().history.items.length, 20);
    assert.ok(s.getState().history.error);
    fail = false;
    await s.getState().loadMore();
    assert.equal(s.getState().history.items.length, 40);
  });
});

describe('live events', () => {
  const ready = async (extra = []) => {
    const api = fakeApi([
      [/scope=recent/, () => ({ notifications: [row(50)], count: 20, recentUnread: 3 })],
      ...extra,
      [/history\?limit=20/, () => ({ notifications: [row(40)], count: 20, nextCursor: null, hasMore: false })],
    ]);
    const s = newStore(api);
    await s.getState().loadRecent(); await s.getState().loadHistory();
    api.calls.length = 0;
    return { api, s };
  };
  it('a live notification updates both lists and the count without any request', async () => {
    const { api, s } = await ready();
    assert.equal(s.getState().receive({ id: 900, message: 'new', category: 'SYSTEM', created_at: new Date().toISOString() }), true);
    assert.equal(s.getState().unread, 21);
    assert.equal(s.getState().recentUnread, 4);
    assert.equal(s.getState().recent.all.items[0].id, 900);
    assert.equal(s.getState().history.items[0].id, 900);
    assert.equal(api.calls.length, 0);
  });
  it('a duplicate event is ignored: no second row, no second increment', async () => {
    const { s } = await ready();
    s.getState().receive({ id: 901, message: 'x' });
    assert.equal(s.getState().receive({ id: 901, message: 'x' }), false);
    assert.equal(s.getState().unread, 21);
    assert.equal(s.getState().recent.all.items.filter((n) => n.id === 901).length, 1);
  });
  it('the modal never holds more than 10 rows', async () => {
    const { s } = await ready();
    for (let i = 0; i < 25; i++) s.getState().receive({ id: 2000 + i, message: 'x', created_at: new Date(Date.now() + i * 1000).toISOString() });
    assert.equal(s.getState().recent.all.items.length, 10);
    assert.equal(s.getState().unread, 45);
  });
  it('respects the Notifications page filter (read view ignores new unread items)', async () => {
    const { s } = await ready([[/filter=read/, () => ({ notifications: [row(8, { is_read: true })], count: 20, nextCursor: null, hasMore: false })]]);
    await s.getState().loadHistory({ status: 'read', category: 'ALL' });
    s.getState().receive({ id: 902, message: 'x' });
    assert.deepEqual(s.getState().history.items.map((n) => n.id), [8]);
    assert.equal(s.getState().unread, 21);
  });
  it('an event that arrives before the lists load still counts once', async () => {
    const api = fakeApi([]);
    const s = newStore(api);
    s.getState().receive({ id: 5, message: 'x' });
    assert.equal(s.getState().unread, null); // unknown until the server answers; never invented
  });
  it('a row older than the Today/Yesterday window is not put in the modal', async () => {
    const { s } = await ready();
    s.getState().receive({ id: 903, message: 'x', created_at: '2020-01-01T00:00:00Z' });
    assert.equal(s.getState().recent.all.items.some((n) => n.id === 903), false);
    assert.equal(s.getState().unread, 21);
  });
});

describe('read state', () => {
  const ready = async () => {
    const api = fakeApi([
      [/read-all/, () => ({ success: true, count: 0 })],
      [/\/read$/, () => ({ success: true, count: 19 })],
      [/unread-count/, () => ({ count: 18 })],
      [/scope=recent/, () => ({ notifications: [row(1), row(2, { is_read: true })], count: 20, recentUnread: 3 })],
      [/history\?limit=20/, () => ({ notifications: [row(1), row(2, { is_read: true }), row(500)], count: 20, nextCursor: null, hasMore: false })],
    ]);
    const s = newStore(api);
    await s.getState().loadRecent(); await s.getState().loadHistory();
    api.calls.length = 0;
    return { api, s };
  };
  it('mark read uses the server count and updates both lists', async () => {
    const { s } = await ready();
    assert.equal(await s.getState().markRead(1), true);
    assert.equal(s.getState().unread, 19);
    assert.equal(s.getState().recentUnread, 2);
    assert.equal(s.getState().history.items.find((n) => n.id === 1).is_read, true);
    assert.equal(s.getState().recent.all.items.find((n) => n.id === 1).is_read, true);
  });
  it('marking the same notification twice cannot decrement twice', async () => {
    const { s } = await ready();
    await s.getState().markRead(1);
    const before = s.getState().recentUnread;
    await s.getState().markRead(1);
    assert.equal(s.getState().recentUnread, before);
  });
  it('fallback without a server count decrements only for a row that was unread', async () => {
    const api = fakeApi([[/\/read$/, () => ({ success: true })], [/scope=recent/, () => ({ notifications: [row(1), row(2, { is_read: true })], count: 10, recentUnread: 2 })]]);
    const s = newStore(api);
    await s.getState().loadRecent();
    await s.getState().markRead(2); // already read
    assert.equal(s.getState().unread, 10);
    await s.getState().markRead(1);
    assert.equal(s.getState().unread, 9);
  });
  it('a failed mark-read changes nothing', async () => {
    const api = fakeApi([[/\/read$/, () => { throw new Error('500'); }], [/scope=recent/, () => ({ notifications: [row(1)], count: 4, recentUnread: 1 })]]);
    const s = newStore(api);
    await s.getState().loadRecent();
    assert.equal(await s.getState().markRead(1), false);
    assert.equal(s.getState().unread, 4);
    assert.equal(s.getState().recent.all.items[0].is_read, false);
  });
  it('mark all read clears the whole account count, not just what is loaded', async () => {
    const { s, api } = await ready();
    assert.equal(s.getState().unread, 20); // 20 unread overall, only 2 loaded unread
    assert.equal(await s.getState().markAllRead(), true);
    assert.equal(s.getState().unread, 0);
    assert.equal(s.getState().recentUnread, 0);
    assert.ok(s.getState().history.items.every((n) => n.is_read));
    assert.match(api.calls[0], /^PUT \/api\/notifications\/read-all\/1$/);
  });
  it('on the Unread filter a read row leaves the list', async () => {
    const api = fakeApi([[/\/read$/, () => ({ success: true, count: 1 })], [/filter=unread/, () => ({ notifications: [row(1), row(2)], count: 2, nextCursor: null, hasMore: false })]]);
    const s = newStore(api);
    await s.getState().loadHistory({ status: 'unread', category: 'ALL' });
    await s.getState().markRead(1);
    assert.deepEqual(s.getState().history.items.map((n) => n.id), [2]);
  });
  it('our own read echo from the stream makes no extra request; a remote change reconciles the count', async () => {
    const { s, api } = await ready();
    await s.getState().markRead(1);
    api.calls.length = 0;
    await s.getState().onRemoteRead({ id: 1 });          // echo of our own action
    assert.equal(api.calls.length, 0);
    await s.getState().onRemoteRead({ id: 500 });        // another device read a loaded row
    assert.deepEqual(api.calls, ['GET /api/notifications/unread-count']);
    assert.equal(s.getState().unread, 18);
    assert.equal(s.getState().history.items.find((n) => n.id === 500).is_read, true);
  });
});

describe('reconnect, midnight, account switch', () => {
  it('resync recovers the recent list, the count and page one only (no full history)', async () => {
    const api = fakeApi([
      [/scope=recent/, () => ({ notifications: [row(1)], count: 9, recentUnread: 1 })],
      [/history\?limit=20/, () => ({ notifications: [row(1)], count: 9, nextCursor: null, hasMore: false })],
    ]);
    const s = newStore(api);
    await s.getState().loadRecent(); await s.getState().loadHistory();
    api.calls.length = 0;
    await s.getState().resync();
    assert.equal(api.calls.length, 2);
    assert.ok(api.calls.every((c) => c.includes('scope=recent') || c.endsWith('history?limit=20')));
  });
  it('rollover re-fetches the recent window and bumps the day tick', async () => {
    const api = fakeApi([[/scope=recent/, () => ({ notifications: [], count: 0, recentUnread: 0 })]]);
    const s = newStore(api);
    await s.getState().loadRecent();
    const tick = s.getState().dayTick;
    await s.getState().rollover();
    assert.equal(s.getState().dayTick, tick + 1);
    assert.equal(api.calls.length, 2);
  });
  it('switching accounts drops every trace of the previous one, and a late response is ignored', async () => {
    const d = deferred();
    const api = fakeApi([[/scope=recent/, () => d.promise]]);
    const s = newStore(api, 1);
    const pending = s.getState().loadRecent();
    s.getState().setUser(2);
    d.resolve({ notifications: [row(1)], count: 99, recentUnread: 9 });
    await pending;
    assert.equal(s.getState().userId, 2);
    assert.equal(s.getState().unread, null);
    assert.equal(s.getState().recent.all.items.length, 0);
  });
});
