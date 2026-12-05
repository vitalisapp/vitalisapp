// tests/unit/validation-schemas.test.js — feature schemas in src/validations (no DB).
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const auth = require('../../src/validations/auth.schema');
const plans = require('../../src/validations/plans.schema');
const bmi = require('../../src/validations/bmi.schema');
const activity = require('../../src/validations/activity.schema');
const nutrient = require('../../src/validations/nutrientGoals.schema');
const progression = require('../../src/validations/progression.schema');
const coach = require('../../src/validations/coach.schema');

const ok = (s, v) => s.safeParse(v).success;
const msg = (s, v) => {
  const r = s.safeParse(v);
  return r.success ? null : r.error.issues[0].message;
};
const STRONG = 'Correct-Horse-9-Battery!';

describe('auth schemas (strict)', () => {
  const reg = { name: 'Ann Lee', email: ' Ann@Example.com ', password: STRONG };

  it('register normalises email, applies defaults, enforces the password policy', () => {
    const r = auth.registerSchema.parse(reg);
    assert.equal(r.email, 'ann@example.com');
    assert.equal(r.verificationMethod, 'email');
    assert.equal(r.agreed, false);
    assert.equal(ok(auth.registerSchema, { ...reg, password: 'short' }), false);
  });

  it('register rejects empty/invalid fields and unexpected properties', () => {
    assert.equal(ok(auth.registerSchema, { ...reg, name: '' }), false);
    assert.equal(ok(auth.registerSchema, { ...reg, email: 'nope' }), false);
    assert.equal(ok(auth.registerSchema, { ...reg, verificationMethod: 'fax' }), false);
    assert.equal(ok(auth.registerSchema, { ...reg, role: 'admin' }), false); // mass assignment
    assert.equal(ok(auth.registerSchema, { ...reg, agreed: 'yes' }), false); // no boolean coercion
  });

  it('login never applies the password policy (existing weak passwords keep working)', () => {
    assert.equal(ok(auth.loginSchema, { email: 'a@b.co', password: 'abc' }), true);
    assert.equal(ok(auth.loginSchema, { email: 'a@b.co', password: '' }), false);
    assert.equal(ok(auth.loginSchema, { email: 'a@b.co', password: 'x'.repeat(129) }), false);
    assert.equal(ok(auth.loginSchema, { email: 'a@b.co', password: 'abc', isAdmin: true }), false);
  });

  it('sms verify needs exactly six digits', () => {
    assert.equal(ok(auth.smsVerifySchema, { email: 'a@b.co', code: '123456' }), true);
    for (const code of ['12345', '1234567', 'abcdef', '']) assert.equal(ok(auth.smsVerifySchema, { email: 'a@b.co', code }), false, code);
  });

  it('forgot-password flow validates each step', () => {
    assert.equal(ok(auth.sendOtpSchema, { email: 'a@b.co' }), true);
    assert.equal(ok(auth.verifyOtpSchema, { email: 'a@b.co', otp: '123' }), false);
    assert.equal(ok(auth.resetPasswordSchema, { email: 'a@b.co', resetToken: 'abcd', newPassword: 'longenough' }), true);
    assert.equal(ok(auth.resetPasswordSchema, { email: 'a@b.co', resetToken: 'abcd', newPassword: 'short' }), false);
  });
});

describe('plans schemas', () => {
  it('ids reject coercion tricks that z.coerce used to accept', () => {
    for (const bad of [true, null, '', [], 0, 1.5]) assert.equal(ok(plans.enrollSchema, { planId: bad }), false, JSON.stringify(bad));
    assert.equal(plans.enrollSchema.parse({ planId: '12' }).planId, 12);
    assert.equal(msg(plans.enrollSchema, {}), 'Valid planId is required');
  });

  it('progress day is bounded 1..365; routine day 1..366', () => {
    assert.equal(ok(plans.progressCompleteSchema, { planId: 1, dayNumber: 365 }), true);
    assert.equal(ok(plans.progressCompleteSchema, { planId: 1, dayNumber: 366 }), false);
    assert.equal(ok(plans.routineParams, { planId: '3', dayNumber: '366' }), true);
    assert.equal(ok(plans.routineParams, { planId: '3', dayNumber: '0' }), false);
  });

  it('create applies defaults; update is partial but never empty', () => {
    const r = plans.createPersonalSchema.parse({ title: ' Shred ' });
    assert.deepEqual([r.title, r.tag, r.intensity, r.targetFocus, r.durationDays, r.description], ['Shred', 'General', 'Moderate', 'General', 7, '']);
    assert.equal(ok(plans.updatePersonalSchema, {}), false);
    assert.equal(ok(plans.updatePersonalSchema, { tag: 'Nope' }), false);
    assert.equal(ok(plans.updatePersonalSchema, { durationDays: '84' }), true);
    assert.equal(ok(plans.updatePersonalSchema, { durationDays: 85 }), false);
  });

  it('create drops unexpected fields (cannot set owner/price/is_template)', () => {
    const r = plans.createPersonalSchema.parse({ title: 'x', owner_user_id: 99, price: 0, is_template: 1 });
    assert.deepEqual(Object.keys(r).sort(), ['description', 'durationDays', 'intensity', 'tag', 'targetFocus', 'title']);
  });

  it('auto-from-goal accepts the frontend payloads and nothing of the wrong type', () => {
    assert.equal(ok(plans.autoFromGoalSchema, {}), true);
    assert.equal(ok(plans.autoFromGoalSchema, { all: true, regenerate: true }), true);
    assert.equal(ok(plans.autoFromGoalSchema, { all: 'true' }), false);
  });
});

describe('bmi schemas', () => {
  const good = { weight_kg: 70, height_cm: 175 };

  it('accepts numbers and numeric strings; normalises age and gender', () => {
    const r = bmi.recordSchema.parse({ weight_kg: '70.5', height_cm: '175', age: '25', gender: ' Male ' });
    assert.deepEqual([r.weight_kg, r.height_cm, r.age, r.gender], [70.5, 175, 25, 'male']);
    const empty = bmi.recordSchema.parse({ ...good, age: '', gender: '' });
    assert.equal(empty.age, undefined);
    assert.equal(empty.gender, undefined);
  });

  it('keeps the original user-facing messages', () => {
    assert.match(msg(bmi.recordSchema, { height_cm: 175 }), /weight \(kg\) and height \(cm\) as numbers/);
    assert.match(msg(bmi.recordSchema, { weight_kg: 'abc', height_cm: 175 }), /as numbers/);
    assert.match(msg(bmi.recordSchema, { weight_kg: 5, height_cm: 175 }), /between 10 and 1000 kg/);
    assert.match(msg(bmi.recordSchema, { weight_kg: 70, height_cm: 400 }), /between 50 and 300 cm/);
    assert.match(msg(bmi.recordSchema, { ...good, age: 25.5 }), /whole number of years/);
    assert.match(msg(bmi.recordSchema, { ...good, gender: 'robot' }), /Male, Female or Other/);
  });

  it('leaves the age range to the controller so AGE_TOO_YOUNG/OLD codes survive', () => {
    assert.equal(ok(bmi.recordSchema, { ...good, age: 5 }), true);
    assert.equal(ok(bmi.recordSchema, { ...good, age: 150 }), true);
  });

  it('list query is bounded', () => {
    assert.deepEqual(bmi.listQuery.parse({}), { limit: 10, offset: 0 });
    assert.equal(ok(bmi.listQuery, { limit: '101' }), false);
  });
});

describe('activity schemas', () => {
  it('save needs at least one measurement and bounds each one', () => {
    assert.equal(ok(activity.saveSchema, { duration: 1800, distance: 5.2, pace: '5:30', route: [[14.5, 121]], is_gps: true, local_date: '2026-12-05' }), true);
    assert.match(msg(activity.saveSchema, {}), /At least one of duration, distance, calories/);
    assert.match(msg(activity.saveSchema, { duration: -1 }), /Invalid activity values/);
    assert.match(msg(activity.saveSchema, { distance: 1001 }), /Invalid activity values/);
    assert.match(msg(activity.saveSchema, { duration: 10, measured_calories: 3001 }), /Invalid activity values/);
    assert.equal(ok(activity.saveSchema, { duration: 'abc' }), false);
    assert.equal(ok(activity.saveSchema, { duration: true }), false);
    assert.equal(ok(activity.saveSchema, { duration: 10, pace: 'x'.repeat(33) }), false);
  });

  it('save keeps old offline-queue payloads working (loose local_date/pace/is_gps)', () => {
    assert.equal(ok(activity.saveSchema, { duration: 60, pace: '–', is_gps: '1', local_date: 'garbage' }), true);
    assert.equal(ok(activity.saveSchema, { duration: 60, calories: null, route: null }), true);
  });

  it('save drops unexpected fields such as user_id', () => {
    const r = activity.saveSchema.parse({ duration: 60, user_id: 99 });
    assert.equal('user_id' in r, false);
  });

  it('edit treats empty strings as "not provided" and bounds values', () => {
    const edit = activity.editSchema.parse({ duration: '', distance: '3.5' });
    assert.equal(edit.duration, undefined);
    assert.equal(edit.distance, 3.5);
    assert.equal(ok(activity.editSchema, { measured_calories: 3001 }), false);
    assert.equal(ok(activity.idParams, { id: 'abc' }), false);
    assert.equal(msg(activity.idParams, { id: 'abc' }), 'Invalid activity id');
  });
});

describe('nutrient goals schemas', () => {
  it('normalises the nutrient name and validates it against the allowed list', () => {
    assert.equal(nutrient.upsertGoalSchema.parse({ nutrient: ' protein ' }).nutrient, 'PROTEIN');
    assert.match(msg(nutrient.upsertGoalSchema, { nutrient: 'zinc' }), /nutrient must be one of/);
    assert.equal(ok(nutrient.upsertGoalSchema, {}), false);
  });

  it('target_value: empty means default; bounded 0-10000', () => {
    assert.equal(nutrient.upsertGoalSchema.parse({ nutrient: 'FAT', target_value: '' }).target_value, null);
    assert.equal(nutrient.upsertGoalSchema.parse({ nutrient: 'FAT', target_value: '55.5' }).target_value, 55.5);
    assert.equal(msg(nutrient.upsertGoalSchema, { nutrient: 'FAT', target_value: 10001 }), 'target_value must be 0-10000');
    assert.equal(ok(nutrient.upsertGoalSchema, { nutrient: 'FAT', target_value: -1 }), false);
  });

  it('route params validate the user id and nutrient', () => {
    assert.equal(nutrient.nutrientParams.parse({ userId: '4', nutrient: 'steps' }).nutrient, 'STEPS');
    assert.equal(msg(nutrient.nutrientParams, { userId: '4', nutrient: 'nope' }), 'Invalid nutrient');
    assert.equal(msg(nutrient.userParams, { userId: 'x' }), 'Invalid user id');
  });
});

describe('progression + coach schemas', () => {
  it('challenge completion needs a clean key and a real workout log id', () => {
    assert.equal(ok(progression.challengeParams, { key: 'first_5k' }), true);
    assert.equal(ok(progression.challengeParams, { key: 'Bad Key!' }), false);
    assert.equal(ok(progression.completeChallengeSchema, { workoutLogId: '9' }), true);
    assert.equal(ok(progression.completeChallengeSchema, { workoutLogId: true }), false);
  });

  it('coach needs context or prompt', () => {
    assert.equal(ok(coach.coachSchema, {}), false);
    assert.equal(ok(coach.coachSchema, { prompt: 'help' }), true);
    assert.equal(coach.coachSchema.parse({ context: 'x' }).workoutType, 'general');
  });
});

describe('logs, feedback, reminder, admin, workout, profile schemas', () => {
  const logs = require('../../src/validations/logs.schema');
  const feedback = require('../../src/validations/feedback.schema');
  const reminder = require('../../src/validations/reminder.schema');
  const admin = require('../../src/validations/admin.schema');
  const workout = require('../../src/validations/workoutLogs.schema');
  const profile = require('../../src/validations/profile.schema');

  it('daily log: whole numbers in range, at least one metric, junk rejected', () => {
    assert.deepEqual(
      { ...logs.logSchema.parse({ calories: '350', steps: 4000.9, minutes: null, local_date: '2026-12-05' }) },
      { calories: 350, steps: 4000, minutes: 0, local_date: '2026-12-05' },
    );
    assert.match(msg(logs.logSchema, {}), /At least one value/);
    assert.match(msg(logs.logSchema, { calories: 20001 }), /out of range/);
    assert.match(msg(logs.logSchema, { steps: 200001 }), /out of range/);
    assert.match(msg(logs.logSchema, { minutes: 1441 }), /out of range/);
    for (const bad of ['abc', true, -5, []]) assert.equal(ok(logs.logSchema, { calories: bad }), false, JSON.stringify(bad));
  });

  it('feedback: trimmed, bounded, email-shaped, original messages kept', () => {
    const good = { name: ' Ann ', email: 'a@b.co', message: ' hi ' };
    assert.deepEqual({ ...feedback.feedbackSchema.parse(good) }, { name: 'Ann', email: 'a@b.co', message: 'hi' });
    assert.equal(msg(feedback.feedbackSchema, { ...good, name: '   ' }), 'All fields are required.');
    assert.equal(msg(feedback.feedbackSchema, { email: 'a@b.co', message: 'x' }), 'All fields are required.');
    assert.equal(msg(feedback.feedbackSchema, { ...good, message: 'x'.repeat(5001) }), 'Feedback fields too long.');
    assert.equal(msg(feedback.feedbackSchema, { ...good, email: 'nope' }), 'Invalid email address.');
    assert.equal(msg(feedback.feedbackSchema, { ...good, name: 42 }), 'All fields are required.');
  });

  it('admin reminder run: hour 0-23, weekday 0-6, userIds are positive ints', () => {
    assert.equal(ok(reminder.adminRunSchema, {}), true);
    assert.equal(ok(reminder.adminRunSchema, { hour: 23, weekday: 0, userIds: [1, 2] }), true);
    assert.equal(msg(reminder.adminRunSchema, { hour: 24 }), 'hour must be 0–23');
    assert.match(msg(reminder.adminRunSchema, { weekday: 7 }), /weekday must be 0/);
    assert.equal(ok(reminder.adminRunSchema, { userIds: [1, 'x'] }), false);
    assert.equal(ok(reminder.adminRunSchema, { userIds: Array(1001).fill(1) }), false);
  });

  it('admin mutations are strict and enum-checked', () => {
    assert.equal(ok(admin.roleSchema, { role: 'admin' }), true);
    assert.equal(ok(admin.roleSchema, { role: 'root' }), false);
    assert.equal(ok(admin.roleSchema, { role: 'admin', email: 'x@y.co' }), false); // mass assignment
    assert.equal(ok(admin.statusSchema, { status: 'deactivated', reason: 'spam' }), true);
    assert.equal(ok(admin.statusSchema, { status: 'banned' }), false);
    assert.equal(ok(admin.statusSchema, { status: 'active', reason: 'x'.repeat(301) }), false);
    assert.equal(ok(admin.userIdParams, { id: '7' }), true);
    assert.equal(msg(admin.userIdParams, { id: 'me' }), 'Invalid user id');
  });

  it('workout end: defaults, bounds, null form_score, passthrough sets', () => {
    const r = workout.endWorkoutSchema.parse({});
    assert.deepEqual([r.status, r.rep_count], ['completed', 0]);
    assert.equal(workout.endWorkoutSchema.parse({ rep_count: '15', form_score: 90 }).rep_count, 15);
    assert.match(msg(workout.endWorkoutSchema, { status: 'paused' }), /status must be one of: completed, cancelled/);
    assert.equal(msg(workout.endWorkoutSchema, { rep_count: -1 }), 'rep_count must be an integer 0–100000');
    assert.equal(msg(workout.endWorkoutSchema, { form_score: 101 }), 'form_score must be an integer 0–100');
    assert.deepEqual(workout.endWorkoutSchema.parse({ sets: [{ reps: 5 }] }).sets, [{ reps: 5 }]);
    assert.equal(msg(workout.idParams, { id: '0' }), 'Invalid workout id');
  });

  it('profile update: type/size guard only; phone rules stay in the controller', () => {
    assert.equal(ok(profile.updateProfileSchema, { fullName: 'Ann', bio: null, phone: '09171234567' }), true);
    assert.equal(ok(profile.updateProfileSchema, { phone: 9171234567 }), true);
    assert.equal(ok(profile.updateProfileSchema, { phone: 'abc' }), true); // PHONE_INVALID is the controller's call
    assert.equal(ok(profile.updateProfileSchema, { fullName: { $ne: '' } }), false);
    assert.equal(ok(profile.updateProfileSchema, { bio: 'x'.repeat(5001) }), false);
    assert.equal('role' in profile.updateProfileSchema.parse({ fullName: 'Ann', role: 'admin' }), false);
    assert.equal(msg(profile.userParams, { userId: 'x' }), 'Invalid user ID');
  });
});

describe('goals, foodLogs, messenger schemas', () => {
  const goals = require('../../src/validations/goals.schema');
  const food = require('../../src/validations/foodLogs.schema');
  const msgr = require('../../src/validations/messenger.schema');

  it('goals: user id param', () => {
    assert.equal(ok(goals.userParams, { userId: '3' }), true);
    assert.equal(msg(goals.userParams, { userId: 'abc' }), 'Invalid user id');
  });

  it('food logs: ids, required food_name, meal_type whitelist, nutrients pass through', () => {
    assert.equal(msg(food.mealParams, { userId: '1', mealId: 'x' }), 'Invalid meal id');
    const r = food.createFoodLogSchema.parse({ food_name: ' Rice ', meal_type: 'Lunch', calories: '200', protein: '4' });
    assert.deepEqual([r.food_name, r.calories, r.protein], ['Rice', '200', '4']);
    assert.equal(msg(food.createFoodLogSchema, { food_name: '   ' }), 'food_name is required');
    assert.equal(msg(food.createFoodLogSchema, {}), 'food_name is required');
    assert.match(msg(food.createFoodLogSchema, { food_name: 'x', meal_type: 'Brunch' }), /meal_type must be one of: Breakfast/);
    assert.equal(ok(food.createFoodLogSchema, { food_name: 'x', meal_type: '' }), true);
  });

  it('messenger: messages and friend actions keep their original messages', () => {
    assert.equal(msg(msgr.conversationParams, { userId: '1', contactId: '0' }), 'Invalid user or contact id');
    assert.equal(ok(msgr.sendMessageSchema, { sender_id: 1, receiver_id: '2', content: ' hi ' }), true);
    assert.equal(msg(msgr.sendMessageSchema, { sender_id: 1, receiver_id: 2, content: '   ' }), 'Missing required fields');
    assert.equal(msg(msgr.sendMessageSchema, { sender_id: 1, receiver_id: 2, content: 'x'.repeat(2001) }), 'Message too long (max 2000 chars)');
    assert.equal('role' in msgr.sendMessageSchema.parse({ sender_id: 1, receiver_id: 2, content: 'a', role: 'admin' }), false);
    assert.equal(msg(msgr.friendAddSchema, { userId: 1 }), 'Missing userId or friendId');
    assert.equal(msg(msgr.requesterSchema, {}), 'Missing requesterId');
    assert.equal(msg(msgr.searchQuery, { query: 'x'.repeat(51) }), 'Search too long (max 50 chars)');
    assert.equal(msg(msgr.friendStatusQuery, {}), 'Missing friendId');
  });
});
