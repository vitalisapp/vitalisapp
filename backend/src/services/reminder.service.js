// Smart reminders (Section 5) — data + sending. Rules: utils/reminderRules.js.
//
// Channels: in-app notification (persisted + live SSE push) for every kind,
// plus ONE weekly progress email (Sunday 18:00). Idempotency: a reminder_log
// row is inserted before sending; the UNIQUE key blocks duplicates.
const ReminderPrefRepo = require('../repositories/ReminderPrefRepo');
const ReminderLogRepo = require('../repositories/ReminderLogRepo');
const NotificationRepo = require('../repositories/NotificationRepo');
const FoodLogRepo = require('../repositories/FoodLogRepo');
const WorkoutLogRepo = require('../repositories/WorkoutLogRepo');
const BmiRecordRepo = require('../repositories/BmiRecordRepo');
const UserSessionRepo = require('../repositories/UserSessionRepo');
const UserRepo = require('../repositories/UserRepo');
const { AppError } = require('../utils/errors');
const rules = require('../utils/reminderRules');

const TZ = process.env.REMINDER_TZ || 'Asia/Manila';
const SOURCE = 'reminder';

function isMissingSchema(e) {
  return e && (e.errno === 1146 || e.errno === 1054);
}

function firstName(name) {
  const n = String(name || '').trim().split(/\s+/)[0];
  return n ? n[0].toUpperCase() + n.slice(1) : 'there';
}

// ── Preferences ────────────────────────────────────────────────────────────
async function getPrefs(userId) {
  try {
    const row = await ReminderPrefRepo.findByUserId(userId);
    if (!row) return { ...rules.DEFAULT_PREFS };
    return Object.fromEntries(rules.PREF_KEYS.map((k) => [k, Boolean(row[k])]));
  } catch (e) {
    if (isMissingSchema(e)) return { ...rules.DEFAULT_PREFS };
    throw e;
  }
}

async function savePrefs(userId, body = {}) {
  const current = await getPrefs(userId);
  const next = { ...current };
  for (const k of rules.PREF_KEYS) {
    if (body[k] === undefined) continue;
    if (typeof body[k] !== 'boolean') throw new AppError(`"${k}" must be on or off.`, 400, 'INVALID_REMINDER_PREF');
    next[k] = body[k];
  }
  try {
    await ReminderPrefRepo.upsert(userId, Object.fromEntries(rules.PREF_KEYS.map((k) => [k, Boolean(next[k])])));
  } catch (e) {
    if (isMissingSchema(e)) throw new AppError('Reminder settings need migration 052 — run npm run db:migrate', 503, 'NEEDS_MIGRATION_052');
    throw e;
  }
  return next;
}

// ── Context for one user ───────────────────────────────────────────────────
async function reminderHistory(userId, today) {
  try {
    const rows = await ReminderLogRepo.listLast30Days(userId, today);
    const lastSent = {};
    let sentToday = 0;
    let lastEmailDaysAgo = null;
    for (const r of rows) {
      if (r.channel === 'email') {
        if (lastEmailDaysAgo == null) lastEmailDaysAgo = Number(r.days_ago);
        continue;
      }
      if (r.d === today) sentToday += 1;
      if (!lastSent[r.kind]) lastSent[r.kind] = { daysAgo: Number(r.days_ago), variant: r.variant == null ? null : Number(r.variant) };
    }
    return { lastSent, sentToday, lastEmailDaysAgo };
  } catch (e) {
    if (isMissingSchema(e)) return null; // pre-052: scheduler stays idle
    throw e;
  }
}

// Whole days from the calendar date `from` ('YYYY-MM-DD') to `today` (MySQL DATEDIFF).
function dayDiff(today, from) {
  const t = Date.parse(`${today}T00:00:00Z`);
  const f = Date.parse(`${from}T00:00:00Z`);
  return Math.round((t - f) / 86400000);
}

async function activityFacts(userId, today) {
  const [food, work, weigh, sinceWorkout, weekDays, days] = await Promise.all([
    FoodLogRepo.countOnDay(userId, today),
    WorkoutLogRepo.countOnDay(userId, today),
    BmiRecordRepo.countOnDay(userId, today),
    WorkoutLogRepo.daysSinceLastCompleted(userId, today),
    WorkoutLogRepo.completedDayCountLast7(userId, today),
    WorkoutLogRepo.completedDaysSince(userId, today, 14),
  ]);
  let since = null;
  try {
    // Most recent sign-in, meal, workout or account creation (1970 when nothing exists).
    const latest = (await Promise.all([
      UserSessionRepo.latestDay(userId),
      FoodLogRepo.latestDay(userId),
      WorkoutLogRepo.latestDay(userId),
      UserRepo.findCreatedDay(userId),
    ])).filter(Boolean).sort().pop() || '1970-01-01';
    since = dayDiff(today, latest);
  } catch { since = null; }
  return {
    loggedToday: Number(food) + Number(work) + Number(weigh),
    workoutDoneToday: Number(work) > 0,
    daysSinceWorkout: sinceWorkout == null ? null : Number(sinceWorkout),
    workoutsThisWeek: Number(weekDays) || 0,
    streak: streakFrom(days, today),
    daysSinceActive: since,
  };
}

function streakFrom(dates, today) {
  const set = new Set(dates);
  const shift = (iso, n) => {
    const [y, m, d] = iso.split('-').map(Number);
    const x = new Date(Date.UTC(y, m - 1, d + n));
    return x.toISOString().slice(0, 10);
  };
  let cursor = set.has(today) ? today : shift(today, -1);
  let n = 0;
  while (set.has(cursor)) { n += 1; cursor = shift(cursor, -1); }
  return n;
}

async function unreadReminderCount(userId) {
  try {
    return Number(await NotificationRepo.countUnreadBySource(userId, SOURCE)) || 0;
  } catch (e) {
    if (isMissingSchema(e)) return 0;
    throw e;
  }
}

// Today's planned workout from the Section 4 coach (only checked in the
// missed-workout window; it is the most expensive lookup).
async function todaysWorkout(userId, zonedNow) {
  try {
    const week = await require('./coachPlan.service').computeWeek(userId, zonedNow);
    if (week.state !== 'ok' || !week.todayEntry) return { planned: false, done: false };
    const e = week.todayEntry;
    return { planned: e.kind === 'workout', done: e.status === 'done', title: e.title };
  } catch {
    return { planned: false, done: false };
  }
}

/** A Date whose local fields equal the wall clock in TZ (for date maths). */
function zonedDate(now, parts) {
  const [y, m, d] = parts.date.split('-').map(Number);
  return new Date(y, m - 1, d, parts.hour, now.getMinutes());
}

// ── Sending ────────────────────────────────────────────────────────────────
// false when this (user, kind, channel, day) was already claimed.
async function claim(userId, kind, channel, day, variant) {
  return ReminderLogRepo.claim({ userId, kind, channel, day, variant });
}

async function unclaim(userId, kind, channel, day) {
  try {
    await ReminderLogRepo.release({ userId, kind, channel, day });
  } catch { /* best effort */ }
}

function notify(userId, r) {
  const { notifyUser } = require('../controllers/notification.controller');
  // Push copy is fixed per kind and generic (no streaks, weights or counts on a lock screen).
  const p = rules.KINDS[r.kind]?.push || {};
  return notifyUser(userId, { message: r.message, type: r.type, category: r.category, source: SOURCE, title: p.title, pushBody: p.body, url: p.url });
}

async function weeklyStats(user, today, goalType) {
  const w = await WorkoutLogRepo.weeklySummary(user.id, today);
  const loggedDays = new Set([
    ...(await FoodLogRepo.distinctDaysAfter(user.id, today, 7)),
    ...(await WorkoutLogRepo.distinctDaysAfter(user.id, today, 7)),
  ]);
  const weights = await BmiRecordRepo.weightsAfter(user.id, today, 7);
  let planned = null;
  try {
    const week = await require('./coachPlan.service').computeWeek(user.id);
    if (week.state === 'ok') planned = week.week.filter((e) => e.kind === 'workout').length;
  } catch { planned = null; }
  const weightChangeKg = weights.length >= 2
    ? Math.round((Number(weights[weights.length - 1]) - Number(weights[0])) * 10) / 10
    : null;
  const stats = {
    workouts: Number(w.workouts) || 0,
    minutes: Math.round((Number(w.secs) || 0) / 60),
    planned,
    logDays: Math.min(7, loggedDays.size),
    weightChangeKg,
  };
  const { interpretWeek } = require('../emails');
  return { stats, interpretation: interpretWeek({ ...stats, goalType }) };
}

async function sendWeeklyEmail(user, today) {
  const { mailConfigured } = require('../config/mailer');
  if (!mailConfigured()) return false;
  if (!(await claim(user.id, 'weekly_email', 'email', today, null))) return false;
  try {
    const { stats, interpretation } = await weeklyStats(user, today, user.goal_type);
    await require('./email.service').sendWeeklyProgressEmail(user.email, { name: user.name, stats, interpretation });
    return true;
  } catch (e) {
    await unclaim(user.id, 'weekly_email', 'email', today); // retry on the next run
    console.warn('[reminders] weekly email failed for user', user.id, e.message);
    return false;
  }
}

/**
 * One scheduler pass. Safe to call repeatedly: every send is idempotent.
 * @param {object} [opts]
 * @param {Date} [opts.now]
 * @param {number} [opts.hour]      override local hour (admin demo)
 * @param {number} [opts.weekday]   override local weekday (admin demo)
 * @param {number[]} [opts.userIds] limit to these users
 */
async function runOnce(opts = {}) {
  const now = opts.now || new Date();
  const parts = rules.zonedParts(now, TZ);
  const hour = opts.hour ?? parts.hour;
  const weekday = opts.weekday ?? parts.weekday;
  const today = parts.date;
  const summary = { today, hour, weekday, users: 0, inApp: 0, emails: 0, byKind: {} };

  const windows = new Set(Object.values(rules.KINDS).map((k) => k.hour));
  const emailWindow = weekday === 0 && hour === 18;
  if (!windows.has(hour) && !emailWindow) return summary;
  if (rules.isQuietHour(hour)) return summary;

  let users;
  try {
    const ids = Array.isArray(opts.userIds) && opts.userIds.length ? opts.userIds.map(Number).filter(Boolean) : null;
    users = await UserRepo.listActiveMembersWithGoal(ids);
  } catch (e) {
    console.warn('[reminders] user query failed:', e.message);
    return summary;
  }

  const zonedNow = zonedDate(now, { ...parts, hour });
  for (const user of users) {
    try {
      const history = await reminderHistory(user.id, today);
      if (!history) return summary; // migration 052 not applied
      summary.users += 1;
      const prefs = await getPrefs(user.id);
      const facts = await activityFacts(user.id, today);
      const workout = [rules.KINDS.plan_day.hour, rules.KINDS.missed_workout.hour].includes(hour) ? await todaysWorkout(user.id, zonedNow) : { planned: false, done: false };

      const due = rules.dueReminders({
        hour,
        weekday,
        name: firstName(user.name),
        prefs,
        ...facts,
        workoutPlannedToday: workout.planned,
        workoutDoneToday: workout.done || facts.workoutDoneToday,
        workout: workout.title,
        sentToday: history.sentToday,
        unreadReminders: await unreadReminderCount(user.id),
        lastSent: history.lastSent,
      });
      for (const r of due) {
        if (!(await claim(user.id, r.kind, 'inapp', today, r.variant))) continue;
        if (await notify(user.id, r)) {
          summary.inApp += 1;
          summary.byKind[r.kind] = (summary.byKind[r.kind] || 0) + 1;
        } else {
          await unclaim(user.id, r.kind, 'inapp', today);
        }
      }

      if (rules.weeklyEmailDue({
        hour, weekday, prefs,
        emailVerified: Boolean(user.is_verified),
        daysSinceActive: facts.daysSinceActive,
        lastSentDaysAgo: history.lastEmailDaysAgo,
      }) && (await sendWeeklyEmail(user, today))) {
        summary.emails += 1;
      }
    } catch (e) {
      console.warn('[reminders] user', user.id, 'skipped:', e.message);
    }
  }
  return summary;
}

/** Send one sample reminder right now (Preferences "Send me a test"). Not logged as a scheduled send. */
async function sendTest(userId, kind) {
  const k = rules.KINDS[kind];
  if (!k) throw new AppError('Choose a reminder type to test.', 400, 'INVALID_REMINDER_KIND');
  const userName = await UserRepo.findNameById(userId);
  const message = k.variants[0]({
    name: firstName(userName), workout: 'your workout', daysSinceWorkout: 3, streak: 3, workoutsThisWeek: 2,
  });
  const { notifyUser } = require('../controllers/notification.controller');
  await notifyUser(userId, { message, type: k.type, category: k.category, source: 'reminder_test', title: k.push?.title, pushBody: k.push?.body, url: k.push?.url });
  return { kind, message };
}

module.exports = { TZ, getPrefs, savePrefs, runOnce, sendTest, streakFrom };
