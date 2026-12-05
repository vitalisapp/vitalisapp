-- 1_seed_reference_data — reference/seed rows carried over from the legacy
-- numbered migrations (030, 037, 040, 043, 053, 054, 056, 061, 065), in order.
-- The structure lives in 0_init; this file holds DATA only: plans + plan
-- content/exercises, the food catalog, and the default admin account.
-- Everything is idempotent (INSERT IGNORE / NOT EXISTS / guarded UPDATEs), so it
-- is safe on a database that already holds these rows.
-- Default admin: admin@gmail.com — change the password after first sign-in.

SET FOREIGN_KEY_CHECKS=0;

-- ── from 030_seeds.sql ──
INSERT IGNORE INTO `plans` (`id`, `name`, `title`, `tag`, `intensity`, `duration`, `target_focus`, `price`, `image_seed`, `description`, `duration_days`) VALUES
(40, '', 'Foundations of Strength', 'Strength', 'Beginner', '4 Weeks', 'Full-Body Strength & Power', 0.00, 'foundations', 'Beginner progressive program', 28),
(41, '', 'Iron Forge Protocol', 'Strength', 'Advanced', '8 Weeks', 'Hypertrophy & Max Strength', 19.99, 'ironforge', 'Advanced 8-week hypertrophy block', 56),
(42, '', 'Fat Loss Sprint', 'Fat Loss', 'Moderate', '2 Weeks', 'Fat Loss', 9.99, 'fatloss', 'High-intensity 2-week block', 14),
(43, '', 'Cardio Surge', 'Cardio', 'Moderate', '4 Weeks', 'Cardio Endurance', 0.00, 'cardiosurge', '4-week aerobic base', 28),
(44, '', 'Mobility Reset', 'Recovery', 'Beginner', '1 Week', 'Recovery', 0.00, 'mobilityreset', '7-day mobility reset', 7),
(45, '', 'Total Flexibility Flow', 'Flexibility', 'Beginner', '2 Weeks', 'Flexibility', 4.99, 'flexflow', '2-week flexibility routine', 14);

DROP TEMPORARY TABLE IF EXISTS seed_plan_catalog;

CREATE TEMPORARY TABLE seed_plan_catalog (seed_pk INT AUTO_INCREMENT PRIMARY KEY, 
  title VARCHAR(200), tag VARCHAR(100), intensity VARCHAR(50),
  weeks INT, focus VARCHAR(100), session_key VARCHAR(30), minutes INT,
  description TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO seed_plan_catalog (title, tag, intensity, weeks, focus, session_key, minutes, description) VALUES
('Bodyweight Basics', 'Strength', 'Beginner', 4, 'Full Body', 'balanced', 25, 'Build a bodyweight routine with squats, scaled push-ups, bridges and core work. Three training days, two mobility days and two rest days per week.'),
('Upper Body Foundations', 'Strength', 'Beginner', 4, 'Upper Body', 'upper', 25, 'Practice pushing and trunk control without weights. Use knee push-ups as needed and keep every repetition controlled.'),
('Lower Body Builder', 'Strength', 'Moderate', 4, 'Lower Body', 'lower', 30, 'Develop leg strength with squats, reverse lunges, glute bridges and calf raises. Alternate training with mobility and rest.'),
('Core Control', 'Strength', 'Beginner', 2, 'Core', 'core', 20, 'Build trunk stability with dead bugs, bird dogs, planks and side planks. Short sessions emphasize steady breathing and control.'),
('Everyday Strength Circuit', 'Strength', 'Moderate', 4, 'Full Body', 'balanced', 30, 'Repeat a balanced bodyweight circuit three times weekly, with dedicated mobility and rest days between sessions.'),
('Low Impact Cardio Start', 'Cardio', 'Beginner', 2, 'Cardio Endurance', 'lowimpact', 20, 'Build an aerobic habit with marching, step jacks, side steps and standing knee lifts. No jumping or equipment required.'),
('Cardio Rhythm', 'Cardio', 'Moderate', 4, 'Cardio Endurance', 'cardio', 25, 'Practice timed bodyweight cardio intervals with recovery between sets. Keep a pace you can maintain throughout the session.'),
('Steady Movement Habit', 'Cardio', 'Beginner', 4, 'Full Body', 'lowimpact', 25, 'Establish a regular movement routine with low-impact intervals, gentle mobility and scheduled rest days.'),
('Full Body Conditioning', 'Fat Loss', 'Moderate', 4, 'Full Body', 'conditioning', 30, 'Combine bodyweight strength and timed cardio to support general conditioning. Includes mobility sessions and rest days.'),
('Quick Conditioning Circuit', 'Fat Loss', 'Moderate', 2, 'Full Body', 'conditioning', 20, 'Short strength-and-cardio sessions for a busy schedule. Use controlled repetitions and take the prescribed rest between sets.'),
('Desk Break Mobility', 'Recovery', 'Beginner', 1, 'Mobility', 'mobility', 15, 'Gentle cat-cow, hip circles, child pose and breathing sessions for breaks from sitting. Stay within a comfortable range.'),
('Gentle Recovery Week', 'Recovery', 'Beginner', 1, 'Recovery', 'mobility', 15, 'A week of easy mobility and breathing with two full rest days. Keep the sessions relaxed rather than strenuous.'),
('Hip Mobility Practice', 'Flexibility', 'Beginner', 2, 'Lower Body', 'hips', 20, 'Practice comfortable hip and lower-body mobility with controlled stretches. Avoid bouncing and never force the range.'),
('Evening Stretch Routine', 'Flexibility', 'Beginner', 2, 'Flexibility', 'stretch', 15, 'Wind down with gentle hamstring, calf, hip-flexor and child-pose holds. Includes two rest days per week.'),
('Athletic Bodyweight Prep', 'Strength', 'Moderate', 4, 'Full Body', 'athletic', 30, 'Build a base of leg strength and trunk control using reverse lunges, squats, shoulder taps and bird dogs.');

DROP TEMPORARY TABLE IF EXISTS seed_new_plans;

CREATE TEMPORARY TABLE seed_new_plans (PRIMARY KEY (seed_pk)) AS
SELECT c.* FROM seed_plan_catalog c
WHERE NOT EXISTS (
  SELECT 1 FROM plans p
  WHERE LOWER(TRIM(p.title)) = LOWER(TRIM(c.title))
     OR LOWER(TRIM(p.name)) = LOWER(TRIM(c.title))
);

INSERT INTO plans (name, title, tag, intensity, duration, target_focus, price, image_seed, description, duration_days, difficulty)
SELECT title, title, tag, intensity, CONCAT(weeks, IF(weeks = 1, ' Week', ' Weeks')),
       focus, 0.00, LOWER(REPLACE(title, ' ', '-')), description, weeks * 7, intensity
FROM seed_new_plans;

DROP TEMPORARY TABLE IF EXISTS seed_day_numbers;

CREATE TEMPORARY TABLE seed_day_numbers (n INT PRIMARY KEY) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO seed_day_numbers VALUES
(1),(2),(3),(4),(5),(6),(7),(8),(9),(10),(11),(12),(13),(14),
(15),(16),(17),(18),(19),(20),(21),(22),(23),(24),(25),(26),(27),(28);

INSERT INTO plan_contents (plan_id, day_number, title, activity_type, description, duration_mins)
SELECT p.id, d.n,
       CONCAT('Day ', d.n, ' - ', CASE
         WHEN MOD(d.n - 1, 7) IN (3,6) THEN 'Rest'
         WHEN c.tag IN ('Recovery','Flexibility') OR MOD(d.n - 1, 7) IN (1,5) THEN 'Mobility'
         ELSE 'Training' END),
       CASE WHEN MOD(d.n - 1, 7) IN (3,6) THEN 'Rest'
         WHEN c.tag IN ('Recovery','Flexibility') OR MOD(d.n - 1, 7) IN (1,5) THEN 'Recovery'
         ELSE 'Workout' END,
       CASE WHEN MOD(d.n - 1, 7) IN (3,6) THEN 'Rest today. An easy walk is optional.'
         WHEN c.tag IN ('Recovery','Flexibility') OR MOD(d.n - 1, 7) IN (1,5)
           THEN 'Move gently and stay within a comfortable range. Do not force stretches.'
         ELSE 'Warm up for 3-5 minutes. Complete the listed sets with the prescribed rest, then cool down. Scale repetitions to maintain good form.' END,
       CASE WHEN MOD(d.n - 1, 7) IN (3,6) THEN 0
         WHEN MOD(d.n - 1, 7) IN (1,5) THEN 15 ELSE c.minutes END
FROM seed_new_plans c JOIN plans p ON p.title = c.title
JOIN seed_day_numbers d ON d.n <= c.weeks * 7;

DROP TEMPORARY TABLE IF EXISTS seed_session_exercises;

CREATE TEMPORARY TABLE seed_session_exercises (seed_pk INT AUTO_INCREMENT PRIMARY KEY, 
  session_key VARCHAR(30), exercise_order INT, exercise_name VARCHAR(150),
  reps VARCHAR(50), seconds INT, notes VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO seed_session_exercises (session_key, exercise_order, exercise_name, reps, seconds, notes) VALUES
('balanced',1,'Bodyweight Squats','10',NULL,'Use a comfortable depth.'),
('balanced',2,'Push-Ups','8',NULL,'Knees down to scale.'),
('balanced',3,'Glute Bridge','12',NULL,'Squeeze gently at the top.'),
('balanced',4,'Plank',NULL,20,'Keep breathing; shorten the hold if needed.'),
('upper',1,'Push-Ups','8',NULL,'Knees down to scale.'),
('upper',2,'Wall Push-Ups','12',NULL,'Keep your body aligned.'),
('upper',3,'Plank Shoulder Taps','10 total',NULL,'Keep hips still.'),
('upper',4,'Bird Dog','8 each side',NULL,'Reach slowly without arching.'),
('lower',1,'Bodyweight Squats','12',NULL,'Keep heels grounded.'),
('lower',2,'Reverse Lunges','8 each side',NULL,'Use support for balance if needed.'),
('lower',3,'Glute Bridge','12',NULL,'Do not overarch your back.'),
('lower',4,'Calf Raises','15',NULL,'Lower slowly.'),
('core',1,'Dead Bug','8 each side',NULL,'Keep the lower back stable.'),
('core',2,'Bird Dog','8 each side',NULL,'Pause briefly at extension.'),
('core',3,'Plank',NULL,20,'Stop before your hips sag.'),
('core',4,'Side Plank',NULL,15,'Hold each side; lower knee down to scale.'),
('lowimpact',1,'March in Place',NULL,40,'Keep an easy conversational pace.'),
('lowimpact',2,'Step Jacks',NULL,40,'Step sideways instead of jumping.'),
('lowimpact',3,'Side Steps',NULL,40,'Use soft knees.'),
('lowimpact',4,'Standing Knee Raises',NULL,30,'Alternate legs slowly.'),
('cardio',1,'Jumping Jacks',NULL,30,'Use step jacks to reduce impact.'),
('cardio',2,'High Knees',NULL,30,'March instead of running to scale.'),
('cardio',3,'Mountain Climbers',NULL,20,'Step feet in slowly if needed.'),
('cardio',4,'Skaters',NULL,30,'Step side to side instead of jumping to scale.'),
('conditioning',1,'Bodyweight Squats','12',NULL,'Use controlled repetitions.'),
('conditioning',2,'Step Jacks',NULL,40,'Maintain a steady pace.'),
('conditioning',3,'Push-Ups','8',NULL,'Knees down to scale.'),
('conditioning',4,'Mountain Climbers',NULL,20,'Step rather than run to scale.'),
('mobility',1,'Cat-Cow','8',NULL,'Move with your breath.'),
('mobility',2,'Hip Circles','8 each direction',NULL,'Use a comfortable range.'),
('mobility',3,'Child''s Pose Hold',NULL,30,'Keep the stretch gentle.'),
('mobility',4,'Deep Breathing',NULL,60,'Breathe slowly and comfortably.'),
('hips',1,'Hip Circles','8 each direction',NULL,'Do not force the range.'),
('hips',2,'Hip Flexor Stretch',NULL,30,'Hold each side without arching your back.'),
('hips',3,'Seated Figure Four Stretch',NULL,30,'Hold each side gently.'),
('hips',4,'Glute Bridge','10',NULL,'Move slowly.'),
('stretch',1,'Hamstring Stretch',NULL,30,'Hold each side without bouncing.'),
('stretch',2,'Calf Stretch',NULL,30,'Hold each side.'),
('stretch',3,'Hip Flexor Stretch',NULL,30,'Hold each side gently.'),
('stretch',4,'Child''s Pose Hold',NULL,30,'Breathe steadily.'),
('athletic',1,'Reverse Lunges','10 each side',NULL,'Step back with control.'),
('athletic',2,'Bodyweight Squats','12',NULL,'Maintain a steady tempo.'),
('athletic',3,'Plank Shoulder Taps','12 total',NULL,'Keep hips still.'),
('athletic',4,'Bird Dog','10 each side',NULL,'Pause at extension.');

INSERT INTO plan_exercises (plan_content_id, exercise_order, exercise_name, sets, reps, duration_seconds, rest_seconds, notes)
SELECT d.id, e.exercise_order, e.exercise_name,
       CASE WHEN d.activity_type = 'Recovery' OR c.intensity = 'Beginner' THEN 2 ELSE 3 END,
       e.reps, e.seconds, IF(d.activity_type = 'Recovery', 20, 45), e.notes
FROM seed_new_plans c JOIN plans p ON p.title = c.title
JOIN plan_contents d ON d.plan_id = p.id
JOIN seed_session_exercises e ON e.session_key =
  CASE WHEN d.activity_type = 'Recovery' AND c.tag NOT IN ('Recovery','Flexibility')
    THEN 'mobility' ELSE c.session_key END
WHERE d.activity_type <> 'Rest';

DROP TEMPORARY TABLE seed_session_exercises;

DROP TEMPORARY TABLE seed_day_numbers;

DROP TEMPORARY TABLE seed_new_plans;

DROP TEMPORARY TABLE seed_plan_catalog;

DROP TEMPORARY TABLE IF EXISTS seed_plan_images;

CREATE TEMPORARY TABLE seed_plan_images (seed_pk INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(200), image_url VARCHAR(500)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO seed_plan_images (title, image_url) VALUES
('Foundations of Strength', '/plans/lucid-origin_Filename_foundations-of-strength.png_Beginner-focused_controlled_bodyweight_squa-0.jpg'),
('Iron Forge Protocol', '/plans/lucid-origin_02_Iron_Forge_Protocol_Filename_iron-forge-protocol.png_Powerful_strength_traini-0.jpg'),
('Fat Loss Sprint', '/plans/lucid-origin_03_Fat_Loss_Sprint_Filename_fat-loss-sprint.png_writing_variant_standard_id_8200-0.jpg'),
('Cardio Surge', '/plans/lucid-origin_04_Cardio_Surge_Filename_cardio-surge.png_writing_variant_standard_id_82004_Crea-0.jpg'),
('Mobility Reset', '/plans/lucid-origin_05_Mobility_Reset_Filename_mobility-reset.png_writing_variant_standard_id_82005_-0.jpg'),
('Total Flexibility Flow', '/plans/lucid-origin_06_Total_Flexibility_Flow_Filename_total-flexibility-flow.png_writing_variant_st-0.jpg'),
('Bodyweight Basics', '/plans/lucid-origin_07_Bodyweight_Basics_Filename_bodyweight-basics.png_writing_variant_standard_id_-0.jpg'),
('Upper Body Foundations', '/plans/lucid-origin_08_Upper_Body_Foundations_Filename_upper-body-foundations.png_writing_variant_st-0.jpg'),
('Lower Body Builder', '/plans/gpt-image-2_09_Lower_Body_Builder_Filename_lower-body-builder.png_writing_variant_standard_i-0.jpg'),
('Core Control', '/plans/gpt-image-2_10_Core_Control_Filename_core-control.png_writing_variant_standard_id_82010_Crea-0.jpg'),
('Everyday Strength Circuit', '/plans/lucid-origin_11_Everyday_Strength_Circuit_Filename_everyday-strength-circuit.png_writing_vari-0.jpg'),
('Low Impact Cardio Start', '/plans/lucid-origin_12_Low_Impact_Cardio_Start_Filename_low-impact-cardio-start.png_writing_variant_-0.jpg'),
('Cardio Rhythm', '/plans/lucid-origin_13_Cardio_Rhythm_Filename_cardio-rhythm.png_writing_variant_standard_id_82013_Cr-0.jpg'),
('Steady Movement Habit', '/plans/lucid-origin_14_Steady_Movement_Habit_Filename_steady-movement-habit.png_writing_variant_stan-0.jpg'),
('Full Body Conditioning', '/plans/gpt-image-2_15_Full_Body_Conditioning_Filename_full-body-conditioning.png_writing_variant_st-0.jpg'),
('Quick Conditioning Circuit', '/plans/gpt-image-2_16_Quick_Conditioning_Circuit_Filename_quick-conditioning-circuit.png_writing_va-0.jpg'),
('Desk Break Mobility', '/plans/lucid-origin_17_Desk_Break_Mobility_Filename_desk-break-mobility.png_writing_variant_standard-0.jpg'),
('Gentle Recovery Week', '/plans/lucid-origin_18_Gentle_Recovery_Week_Filename_gentle-recovery-week.png_writing_variant_standa-0.jpg'),
('Hip Mobility Practice', '/plans/gpt-image-2_19_Hip_Mobility_Practice_Filename_hip-mobility-practice.png_writing_variant_stan-0.jpg'),
('Evening Stretch Routine', '/plans/gpt-image-2.5-sunburst_can_you_regenerate_the_20_cause_the_legs_looks_like_its_been_cut_of_regenerate_i-0.jpg'),
('Athletic Bodyweight Prep', '/plans/lucid-origin_21_Athletic_Bodyweight_Prep_Filename_athletic-bodyweight-prep.png_writing_varian-0.jpg');

SET @seed_image_sql = IF(
  (SELECT COUNT(*) FROM information_schema.columns
   WHERE table_schema = DATABASE() AND table_name = 'plans'
     AND column_name IN ('image_url', 'owner_user_id', 'is_template')) = 3,
  'UPDATE plans p JOIN seed_plan_images i ON LOWER(TRIM(p.title)) = LOWER(TRIM(i.title))
   SET p.image_url = i.image_url WHERE p.owner_user_id IS NULL AND p.is_template = 1',
  'SELECT ''Plan covers require completed migrations; run npm run seed:plans afterwards'' AS seed_notice'
);

PREPARE seed_image_update FROM @seed_image_sql;

EXECUTE seed_image_update;

DEALLOCATE PREPARE seed_image_update;

DROP TEMPORARY TABLE seed_plan_images;


-- ── from 037_meal_type_food_catalog.sql ──
INSERT IGNORE INTO `food_catalog` (`name`, `serving_label`, `calories`, `protein`, `carbs`, `fat`) VALUES
('Banana', '1 medium', 105, 1.30, 27.00, 0.40),
('Apple', '1 medium', 95, 0.50, 25.00, 0.30),
('Orange', '1 medium', 62, 1.20, 15.40, 0.20),
('Strawberries', '1 cup', 53, 1.10, 12.70, 0.50),
('Blueberries', '1 cup', 84, 1.10, 21.00, 0.50),
('Grapes', '1 cup', 62, 0.60, 15.80, 0.30),
('Mango', '1 cup', 99, 1.40, 24.70, 0.60),
('Pineapple', '1 cup', 82, 0.90, 21.60, 0.20),
('Watermelon', '1 cup', 46, 0.90, 11.50, 0.20),
('Avocado', '1/2 fruit', 161, 2.00, 8.60, 14.70),
('Raisins', '1/4 cup', 108, 1.10, 29.00, 0.20),
('Dates', '3 pieces', 200, 1.80, 53.00, 0.30),
('Boiled egg', '1 large', 78, 6.30, 0.60, 5.30),
('Fried egg', '1 large', 90, 6.30, 0.40, 7.00),
('Egg white', '1 large', 17, 3.60, 0.20, 0.10),
('Omelette (2 eggs)', '1 serving', 200, 13.00, 2.00, 15.50),
('Chicken breast, grilled', '100 g', 165, 31.00, 0.00, 3.60),
('Chicken thigh, roasted', '100 g', 209, 26.00, 0.00, 10.90),
('Chicken wings, fried', '6 pieces', 425, 38.00, 11.00, 24.00),
('Beef steak, grilled', '100 g', 271, 25.00, 0.00, 19.00),
('Ground beef, 85% lean', '100 g', 218, 26.00, 0.00, 12.00),
('Pork chop, grilled', '100 g', 231, 26.00, 0.00, 13.60),
('Bacon', '2 slices', 86, 5.80, 0.20, 6.70),
('Salmon, baked', '100 g', 208, 20.00, 0.00, 13.40),
('Tuna, canned in water', '100 g', 116, 25.50, 0.00, 0.80),
('Shrimp, steamed', '100 g', 99, 24.00, 0.20, 0.30),
('Tilapia, cooked', '100 g', 129, 26.00, 0.00, 2.70),
('Turkey breast, sliced', '100 g', 104, 17.00, 4.20, 1.70),
('Tofu, firm', '100 g', 144, 17.00, 2.80, 8.70),
('Tempeh', '100 g', 192, 20.30, 7.60, 10.80),
('Lentils, cooked', '1 cup', 230, 18.00, 40.00, 0.80),
('Black beans, cooked', '1 cup', 227, 15.20, 40.80, 0.90),
('Chickpeas, cooked', '1 cup', 269, 14.50, 44.90, 4.20),
('Kidney beans, cooked', '1 cup', 225, 15.40, 40.40, 0.90),
('Edamame', '1 cup', 188, 18.40, 13.80, 8.10),
('Hummus', '2 tbsp', 70, 2.00, 6.00, 5.00),
('White rice, cooked', '1 cup', 205, 4.30, 45.00, 0.40),
('Brown rice, cooked', '1 cup', 218, 5.00, 46.00, 1.60),
('Quinoa, cooked', '1 cup', 222, 8.10, 39.40, 3.60),
('Pasta, cooked', '1 cup', 220, 8.10, 43.00, 1.30),
('Spaghetti with tomato sauce', '1 cup', 267, 9.50, 48.00, 4.30),
('Mac and cheese', '1 cup', 310, 13.00, 35.00, 12.00),
('Ramen, instant', '1 pack', 380, 8.00, 52.00, 15.00),
('Bread, white', '1 slice', 79, 2.70, 15.00, 1.00),
('Bread, whole wheat', '1 slice', 81, 4.00, 14.00, 1.10),
('Bagel, plain', '1 medium', 289, 11.00, 56.00, 1.70),
('Croissant', '1 medium', 231, 4.70, 26.00, 12.00),
('Tortilla, flour', '1 medium', 146, 4.00, 25.00, 3.50),
('Pancakes', '2 medium', 175, 5.00, 22.00, 7.00),
('French toast', '2 slices', 320, 12.00, 36.00, 14.00),
('Waffles', '2 round', 218, 5.90, 25.00, 10.60),
('Oatmeal, cooked', '1 cup', 154, 6.00, 27.00, 3.20),
('Breakfast cereal, flakes', '1 cup', 124, 3.00, 29.00, 0.50),
('Granola', '1/2 cup', 213, 6.10, 35.20, 6.40),
('Milk, whole', '1 cup', 149, 7.70, 11.70, 7.90),
('Milk, skim', '1 cup', 83, 8.30, 12.20, 0.20),
('Almond milk, unsweetened', '1 cup', 39, 1.50, 3.40, 2.50),
('Greek yogurt, plain', '1 cup', 146, 23.60, 9.00, 0.80),
('Yogurt, fruit-flavored', '1 cup', 243, 10.30, 46.00, 2.60),
('Cheddar cheese', '1 slice', 113, 7.00, 0.40, 9.30),
('Mozzarella', '1 oz', 85, 6.30, 0.60, 6.30),
('Cottage cheese', '1/2 cup', 110, 14.00, 4.00, 4.50),
('Cream cheese', '1 tbsp', 99, 1.70, 0.80, 9.90),
('Butter', '1 tbsp', 102, 0.10, 0.00, 11.50),
('Peanut butter', '2 tbsp', 188, 8.00, 6.00, 16.00),
('Almonds', '1 oz', 164, 6.00, 6.10, 14.20),
('Walnuts', '1 oz', 185, 4.30, 3.90, 18.50),
('Cashews', '1 oz', 157, 5.20, 8.60, 12.40),
('Mixed nuts', '1 oz', 173, 5.00, 6.00, 15.00),
('Trail mix', '1/4 cup', 173, 5.00, 17.00, 10.00),
('Pizza, cheese', '1 slice', 285, 12.00, 36.00, 10.00),
('Cheeseburger', '1 sandwich', 535, 30.00, 39.00, 28.00),
('Beef burrito', '1 burrito', 430, 17.00, 45.00, 19.00),
('Chicken taco', '1 taco', 210, 12.00, 19.00, 9.00),
('Chicken sandwich, fried', '1 sandwich', 540, 28.00, 45.00, 28.00),
('Hot dog', '1 piece', 290, 10.40, 24.30, 17.50),
('Club sandwich', '1 half', 310, 18.00, 28.00, 14.00),
('Turkey sandwich', '1 whole', 480, 25.00, 55.00, 17.00),
('Sushi roll, salmon', '6 pieces', 304, 13.00, 42.00, 7.00),
('Pad thai', '1 plate', 660, 22.00, 82.00, 27.00),
('Fried rice', '1 cup', 348, 10.00, 51.00, 11.00),
('Chicken curry with rice', '1 plate', 640, 30.00, 75.00, 24.00),
('Caesar salad with chicken', '1 bowl', 470, 33.00, 12.00, 31.00),
('Greek salad', '1 bowl', 270, 7.00, 14.00, 22.00),
('French fries', '1 medium', 378, 4.00, 48.00, 19.00),
('Potato chips', '1 oz', 152, 2.00, 15.00, 10.00),
('Mashed potatoes', '1 cup', 237, 4.00, 35.00, 9.00),
('Baked potato', '1 medium', 161, 4.30, 37.00, 0.20),
('Sweet potato, baked', '1 medium', 103, 2.30, 24.00, 0.10),
('Corn on the cob', '1 ear', 90, 3.00, 19.00, 1.30),
('Broccoli, steamed', '1 cup', 55, 3.70, 11.20, 0.60),
('Carrots, raw', '1 cup', 52, 1.20, 12.30, 0.30),
('Mixed greens salad', '1 bowl', 45, 2.00, 8.00, 0.60),
('Tomato soup', '1 cup', 130, 3.00, 23.00, 2.80),
('Chicken noodle soup', '1 cup', 120, 9.00, 12.00, 3.50),
('Chocolate chip cookie', '1 cookie', 148, 1.60, 20.00, 7.00),
('Brownie', '1 square', 243, 2.70, 39.00, 9.00),
('Ice cream, vanilla', '1/2 cup', 137, 2.30, 16.00, 7.30),
('Donut, glazed', '1 donut', 269, 3.90, 31.00, 15.00),
('Muffin, blueberry', '1 medium', 377, 5.30, 54.00, 15.00),
('Cake, chocolate', '1 slice', 352, 4.30, 51.00, 15.00),
('Energy bar', '1 bar', 180, 6.00, 22.00, 8.00),
('Protein shake, whey', '1 scoop in water', 130, 25.00, 3.00, 1.50),
('Protein bar', '1 bar', 220, 20.00, 24.00, 7.00),
('Dark chocolate', '1 oz', 170, 2.20, 13.00, 12.10),
('Honey', '1 tbsp', 64, 0.10, 17.30, 0.00),
('Black coffee', '1 cup', 2, 0.30, 0.00, 0.00),
('Latte', '1 medium', 190, 10.00, 18.00, 9.00),
('Orange juice', '1 cup', 112, 1.70, 26.00, 0.50),
('Cola', '1 can (330 ml)', 139, 0.00, 39.00, 0.00),
('Diet cola', '1 can (330 ml)', 0, 0.00, 0.00, 0.00),
('Beer', '1 bottle (355 ml)', 153, 1.60, 13.00, 0.00),
('Red wine', '5 oz', 125, 0.10, 3.80, 0.00),
('Green smoothie', '1 cup', 130, 4.00, 24.00, 2.00);


-- ── from 040_admin_seed.sql ──
INSERT INTO `users`
  (`name`, `email`, `password`, `is_verified`, `onboarding_completed`,
   `accepted_terms_at`, `accepted_terms_version`, `status`, `role`)
VALUES
  ('Vitalis Admin', 'admin@gmail.com',
   '$2b$10$nRmo/jnklbzPAdBuIFRqJu3b69VdhC6yyiFWq0gDc9wkg1agFnJU6',
   1, 1, NOW(), '1.0', 'active', 'admin')
ON DUPLICATE KEY UPDATE
  `role` = 'admin',
  `status` = 'active',
  `is_verified` = 1,
  `onboarding_completed` = 1;


-- ── from 043_food_grams.sql ──
UPDATE `food_catalog` SET `serving_grams` = 100.0 WHERE `serving_label` = '100 g';

UPDATE `food_catalog` SET `serving_grams` = 28.3 WHERE `serving_label` = '1 oz';

UPDATE `food_catalog`
SET `serving_grams` = CASE `name`
  WHEN 'Banana' THEN 118.0
  WHEN 'Apple' THEN 182.0
  WHEN 'Orange' THEN 131.0
  WHEN 'Strawberries' THEN 152.0
  WHEN 'Blueberries' THEN 148.0
  WHEN 'Grapes' THEN 151.0
  WHEN 'Mango' THEN 165.0
  WHEN 'Pineapple' THEN 165.0
  WHEN 'Watermelon' THEN 152.0
  WHEN 'Avocado' THEN 100.0
  WHEN 'Raisins' THEN 43.0
  WHEN 'Dates' THEN 72.0
  WHEN 'Boiled egg' THEN 50.0
  WHEN 'Fried egg' THEN 50.0
  WHEN 'Egg white' THEN 33.0
  WHEN 'Omelette (2 eggs)' THEN 120.0
  WHEN 'Chicken wings, fried' THEN 300.0
  WHEN 'Bacon' THEN 24.0
  WHEN 'Lentils, cooked' THEN 198.0
  WHEN 'Black beans, cooked' THEN 172.0
  WHEN 'Chickpeas, cooked' THEN 164.0
  WHEN 'Kidney beans, cooked' THEN 177.0
  WHEN 'Edamame' THEN 155.0
  WHEN 'Hummus' THEN 30.0
  WHEN 'White rice, cooked' THEN 158.0
  WHEN 'Brown rice, cooked' THEN 195.0
  WHEN 'Quinoa, cooked' THEN 185.0
  WHEN 'Pasta, cooked' THEN 140.0
  WHEN 'Spaghetti with tomato sauce' THEN 250.0
  WHEN 'Mac and cheese' THEN 200.0
  WHEN 'Ramen, instant' THEN 380.0
  WHEN 'Bread, white' THEN 28.0
  WHEN 'Bread, whole wheat' THEN 32.0
  WHEN 'Bagel, plain' THEN 105.0
  WHEN 'Croissant' THEN 57.0
  WHEN 'Tortilla, flour' THEN 49.0
  WHEN 'Pancakes' THEN 150.0
  WHEN 'French toast' THEN 130.0
  WHEN 'Waffles' THEN 150.0
  WHEN 'Oatmeal, cooked' THEN 234.0
  WHEN 'Breakfast cereal, flakes' THEN 28.0
  WHEN 'Granola' THEN 61.0
  WHEN 'Milk, whole' THEN 244.0
  WHEN 'Milk, skim' THEN 245.0
  WHEN 'Almond milk, unsweetened' THEN 240.0
  WHEN 'Greek yogurt, plain' THEN 245.0
  WHEN 'Yogurt, fruit-flavored' THEN 245.0
  WHEN 'Cheddar cheese' THEN 28.0
  WHEN 'Cottage cheese' THEN 113.0
  WHEN 'Cream cheese' THEN 15.0
  WHEN 'Butter' THEN 14.0
  WHEN 'Peanut butter' THEN 32.0
  WHEN 'Trail mix' THEN 38.0
  WHEN 'Pizza, cheese' THEN 107.0
  WHEN 'Cheeseburger' THEN 200.0
  WHEN 'Beef burrito' THEN 250.0
  WHEN 'Chicken taco' THEN 100.0
  WHEN 'Chicken sandwich, fried' THEN 200.0
  WHEN 'Hot dog' THEN 120.0
  WHEN 'Club sandwich' THEN 180.0
  WHEN 'Turkey sandwich' THEN 250.0
  WHEN 'Sushi roll, salmon' THEN 180.0
  WHEN 'Pad thai' THEN 300.0
  WHEN 'Fried rice' THEN 198.0
  WHEN 'Chicken curry with rice' THEN 400.0
  WHEN 'Caesar salad with chicken' THEN 350.0
  WHEN 'Greek salad' THEN 300.0
  WHEN 'French fries' THEN 117.0
  WHEN 'Mashed potatoes' THEN 210.0
  WHEN 'Baked potato' THEN 173.0
  WHEN 'Sweet potato, baked' THEN 150.0
  WHEN 'Corn on the cob' THEN 90.0
  WHEN 'Broccoli, steamed' THEN 156.0
  WHEN 'Carrots, raw' THEN 128.0
  WHEN 'Mixed greens salad' THEN 85.0
  WHEN 'Tomato soup' THEN 245.0
  WHEN 'Chicken noodle soup' THEN 240.0
  WHEN 'Chocolate chip cookie' THEN 30.0
  WHEN 'Brownie' THEN 56.0
  WHEN 'Ice cream, vanilla' THEN 66.0
  WHEN 'Donut, glazed' THEN 60.0
  WHEN 'Muffin, blueberry' THEN 113.0
  WHEN 'Cake, chocolate' THEN 95.0
  WHEN 'Energy bar' THEN 45.0
  WHEN 'Protein shake, whey' THEN 32.0
  WHEN 'Protein bar' THEN 60.0
  WHEN 'Honey' THEN 21.0
  WHEN 'Black coffee' THEN 240.0
  WHEN 'Latte' THEN 350.0
  WHEN 'Orange juice' THEN 248.0
  WHEN 'Cola' THEN 330.0
  WHEN 'Diet cola' THEN 330.0
  WHEN 'Beer' THEN 355.0
  WHEN 'Red wine' THEN 147.0
  WHEN 'Green smoothie' THEN 240.0
  ELSE `serving_grams`
END;


-- ── from 053_food_details.sql ──
UPDATE `food_catalog`
SET `sugar` = CASE `name`
  WHEN 'Banana' THEN 14.4
  WHEN 'Apple' THEN 19
  WHEN 'Orange' THEN 12.2
  WHEN 'Strawberries' THEN 7.4
  WHEN 'Blueberries' THEN 14.7
  WHEN 'Grapes' THEN 15
  WHEN 'Mango' THEN 22.5
  WHEN 'Pineapple' THEN 16.3
  WHEN 'Watermelon' THEN 9.4
  WHEN 'Avocado' THEN 0.7
  WHEN 'Raisins' THEN 21
  WHEN 'Dates' THEN 48
  WHEN 'Boiled egg' THEN 0.6
  WHEN 'Fried egg' THEN 0.2
  WHEN 'Egg white' THEN 0.2
  WHEN 'Omelette (2 eggs)' THEN 1
  WHEN 'Chicken breast, grilled' THEN 0
  WHEN 'Chicken thigh, roasted' THEN 0
  WHEN 'Chicken wings, fried' THEN 0
  WHEN 'Beef steak, grilled' THEN 0
  WHEN 'Ground beef, 85% lean' THEN 0
  WHEN 'Pork chop, grilled' THEN 0
  WHEN 'Bacon' THEN 0
  WHEN 'Salmon, baked' THEN 0
  WHEN 'Tuna, canned in water' THEN 0
  WHEN 'Shrimp, steamed' THEN 0
  WHEN 'Tilapia, cooked' THEN 0
  WHEN 'Turkey breast, sliced' THEN 3.5
  WHEN 'Tofu, firm' THEN 0.6
  WHEN 'Tempeh' THEN 0
  WHEN 'Lentils, cooked' THEN 3.6
  WHEN 'Black beans, cooked' THEN 0.6
  WHEN 'Chickpeas, cooked' THEN 7.9
  WHEN 'Kidney beans, cooked' THEN 0.6
  WHEN 'Edamame' THEN 3.4
  WHEN 'Hummus' THEN 0.1
  WHEN 'White rice, cooked' THEN 0.1
  WHEN 'Brown rice, cooked' THEN 0.7
  WHEN 'Quinoa, cooked' THEN 1.6
  WHEN 'Pasta, cooked' THEN 0.8
  WHEN 'Spaghetti with tomato sauce' THEN 8
  WHEN 'Mac and cheese' THEN 6
  WHEN 'Ramen, instant' THEN 2
  WHEN 'Bread, white' THEN 1.4
  WHEN 'Bread, whole wheat' THEN 1.4
  WHEN 'Bagel, plain' THEN 5
  WHEN 'Croissant' THEN 6
  WHEN 'Tortilla, flour' THEN 1.5
  WHEN 'Pancakes' THEN 6
  WHEN 'French toast' THEN 10
  WHEN 'Waffles' THEN 5
  WHEN 'Oatmeal, cooked' THEN 0.6
  WHEN 'Breakfast cereal, flakes' THEN 3
  WHEN 'Granola' THEN 12
  WHEN 'Milk, whole' THEN 12.3
  WHEN 'Milk, skim' THEN 12.5
  WHEN 'Almond milk, unsweetened' THEN 0
  WHEN 'Greek yogurt, plain' THEN 8
  WHEN 'Yogurt, fruit-flavored' THEN 40
  WHEN 'Cheddar cheese' THEN 0.1
  WHEN 'Mozzarella' THEN 0.3
  WHEN 'Cottage cheese' THEN 3
  WHEN 'Cream cheese' THEN 0.5
  WHEN 'Butter' THEN 0
  WHEN 'Peanut butter' THEN 3
  WHEN 'Almonds' THEN 1.2
  WHEN 'Walnuts' THEN 0.7
  WHEN 'Cashews' THEN 1.7
  WHEN 'Mixed nuts' THEN 1.3
  WHEN 'Trail mix' THEN 12
  WHEN 'Pizza, cheese' THEN 3.8
  WHEN 'Cheeseburger' THEN 9
  WHEN 'Beef burrito' THEN 3
  WHEN 'Chicken taco' THEN 2
  WHEN 'Chicken sandwich, fried' THEN 6
  WHEN 'Hot dog' THEN 4
  WHEN 'Club sandwich' THEN 4
  WHEN 'Turkey sandwich' THEN 6
  WHEN 'Sushi roll, salmon' THEN 6
  WHEN 'Pad thai' THEN 18
  WHEN 'Fried rice' THEN 2
  WHEN 'Chicken curry with rice' THEN 6
  WHEN 'Caesar salad with chicken' THEN 3
  WHEN 'Greek salad' THEN 7
  WHEN 'French fries' THEN 0.3
  WHEN 'Potato chips' THEN 0.1
  WHEN 'Mashed potatoes' THEN 2
  WHEN 'Baked potato' THEN 2
  WHEN 'Sweet potato, baked' THEN 7.4
  WHEN 'Corn on the cob' THEN 4.5
  WHEN 'Broccoli, steamed' THEN 2.2
  WHEN 'Carrots, raw' THEN 6
  WHEN 'Mixed greens salad' THEN 2
  WHEN 'Tomato soup' THEN 12
  WHEN 'Chicken noodle soup' THEN 1
  WHEN 'Chocolate chip cookie' THEN 10
  WHEN 'Brownie' THEN 24
  WHEN 'Ice cream, vanilla' THEN 14
  WHEN 'Donut, glazed' THEN 13
  WHEN 'Muffin, blueberry' THEN 30
  WHEN 'Cake, chocolate' THEN 35
  WHEN 'Energy bar' THEN 12
  WHEN 'Protein shake, whey' THEN 1.5
  WHEN 'Protein bar' THEN 6
  WHEN 'Dark chocolate' THEN 7
  WHEN 'Honey' THEN 17.2
  WHEN 'Black coffee' THEN 0
  WHEN 'Latte' THEN 17
  WHEN 'Orange juice' THEN 21
  WHEN 'Cola' THEN 39
  WHEN 'Diet cola' THEN 0
  WHEN 'Beer' THEN 0
  WHEN 'Red wine' THEN 0.9
  WHEN 'Green smoothie' THEN 18
  ELSE `sugar`
END
WHERE `sugar` IS NULL;

UPDATE `food_catalog`
SET `sodium` = CASE `name`
  WHEN 'Banana' THEN 1
  WHEN 'Apple' THEN 2
  WHEN 'Orange' THEN 0
  WHEN 'Strawberries' THEN 2
  WHEN 'Blueberries' THEN 1
  WHEN 'Grapes' THEN 2
  WHEN 'Mango' THEN 2
  WHEN 'Pineapple' THEN 2
  WHEN 'Watermelon' THEN 2
  WHEN 'Avocado' THEN 7
  WHEN 'Raisins' THEN 4
  WHEN 'Dates' THEN 1
  WHEN 'Boiled egg' THEN 62
  WHEN 'Fried egg' THEN 95
  WHEN 'Egg white' THEN 55
  WHEN 'Omelette (2 eggs)' THEN 350
  WHEN 'Chicken breast, grilled' THEN 74
  WHEN 'Chicken thigh, roasted' THEN 95
  WHEN 'Chicken wings, fried' THEN 900
  WHEN 'Beef steak, grilled' THEN 60
  WHEN 'Ground beef, 85% lean' THEN 72
  WHEN 'Pork chop, grilled' THEN 62
  WHEN 'Bacon' THEN 370
  WHEN 'Salmon, baked' THEN 61
  WHEN 'Tuna, canned in water' THEN 250
  WHEN 'Shrimp, steamed' THEN 220
  WHEN 'Tilapia, cooked' THEN 56
  WHEN 'Turkey breast, sliced' THEN 1000
  WHEN 'Tofu, firm' THEN 14
  WHEN 'Tempeh' THEN 9
  WHEN 'Lentils, cooked' THEN 4
  WHEN 'Black beans, cooked' THEN 2
  WHEN 'Chickpeas, cooked' THEN 11
  WHEN 'Kidney beans, cooked' THEN 4
  WHEN 'Edamame' THEN 9
  WHEN 'Hummus' THEN 115
  WHEN 'White rice, cooked' THEN 2
  WHEN 'Brown rice, cooked' THEN 10
  WHEN 'Quinoa, cooked' THEN 13
  WHEN 'Pasta, cooked' THEN 1
  WHEN 'Spaghetti with tomato sauce' THEN 650
  WHEN 'Mac and cheese' THEN 800
  WHEN 'Ramen, instant' THEN 1700
  WHEN 'Bread, white' THEN 150
  WHEN 'Bread, whole wheat' THEN 140
  WHEN 'Bagel, plain' THEN 450
  WHEN 'Croissant' THEN 270
  WHEN 'Tortilla, flour' THEN 330
  WHEN 'Pancakes' THEN 400
  WHEN 'French toast' THEN 600
  WHEN 'Waffles' THEN 480
  WHEN 'Oatmeal, cooked' THEN 115
  WHEN 'Breakfast cereal, flakes' THEN 200
  WHEN 'Granola' THEN 100
  WHEN 'Milk, whole' THEN 105
  WHEN 'Milk, skim' THEN 103
  WHEN 'Almond milk, unsweetened' THEN 170
  WHEN 'Greek yogurt, plain' THEN 85
  WHEN 'Yogurt, fruit-flavored' THEN 140
  WHEN 'Cheddar cheese' THEN 180
  WHEN 'Mozzarella' THEN 175
  WHEN 'Cottage cheese' THEN 400
  WHEN 'Cream cheese' THEN 90
  WHEN 'Butter' THEN 90
  WHEN 'Peanut butter' THEN 150
  WHEN 'Almonds' THEN 0
  WHEN 'Walnuts' THEN 1
  WHEN 'Cashews' THEN 3
  WHEN 'Mixed nuts' THEN 90
  WHEN 'Trail mix' THEN 80
  WHEN 'Pizza, cheese' THEN 640
  WHEN 'Cheeseburger' THEN 1050
  WHEN 'Beef burrito' THEN 1100
  WHEN 'Chicken taco' THEN 500
  WHEN 'Chicken sandwich, fried' THEN 1200
  WHEN 'Hot dog' THEN 800
  WHEN 'Club sandwich' THEN 900
  WHEN 'Turkey sandwich' THEN 1400
  WHEN 'Sushi roll, salmon' THEN 500
  WHEN 'Pad thai' THEN 1600
  WHEN 'Fried rice' THEN 800
  WHEN 'Chicken curry with rice' THEN 1000
  WHEN 'Caesar salad with chicken' THEN 1000
  WHEN 'Greek salad' THEN 800
  WHEN 'French fries' THEN 270
  WHEN 'Potato chips' THEN 150
  WHEN 'Mashed potatoes' THEN 630
  WHEN 'Baked potato' THEN 17
  WHEN 'Sweet potato, baked' THEN 41
  WHEN 'Corn on the cob' THEN 1
  WHEN 'Broccoli, steamed' THEN 64
  WHEN 'Carrots, raw' THEN 88
  WHEN 'Mixed greens salad' THEN 30
  WHEN 'Tomato soup' THEN 700
  WHEN 'Chicken noodle soup' THEN 850
  WHEN 'Chocolate chip cookie' THEN 100
  WHEN 'Brownie' THEN 140
  WHEN 'Ice cream, vanilla' THEN 53
  WHEN 'Donut, glazed' THEN 260
  WHEN 'Muffin, blueberry' THEN 340
  WHEN 'Cake, chocolate' THEN 300
  WHEN 'Energy bar' THEN 120
  WHEN 'Protein shake, whey' THEN 100
  WHEN 'Protein bar' THEN 200
  WHEN 'Dark chocolate' THEN 6
  WHEN 'Honey' THEN 1
  WHEN 'Black coffee' THEN 5
  WHEN 'Latte' THEN 150
  WHEN 'Orange juice' THEN 2
  WHEN 'Cola' THEN 15
  WHEN 'Diet cola' THEN 40
  WHEN 'Beer' THEN 14
  WHEN 'Red wine' THEN 6
  WHEN 'Green smoothie' THEN 50
  ELSE `sodium`
END
WHERE `sodium` IS NULL;

UPDATE `food_catalog`
SET `category` = CASE `name`
  WHEN 'Banana' THEN 'fruit'
  WHEN 'Apple' THEN 'fruit'
  WHEN 'Orange' THEN 'fruit'
  WHEN 'Strawberries' THEN 'fruit'
  WHEN 'Blueberries' THEN 'fruit'
  WHEN 'Grapes' THEN 'fruit'
  WHEN 'Mango' THEN 'fruit'
  WHEN 'Pineapple' THEN 'fruit'
  WHEN 'Watermelon' THEN 'fruit'
  WHEN 'Avocado' THEN 'fruit'
  WHEN 'Raisins' THEN 'fruit'
  WHEN 'Dates' THEN 'fruit'
  WHEN 'Boiled egg' THEN 'egg'
  WHEN 'Fried egg' THEN 'egg'
  WHEN 'Egg white' THEN 'egg'
  WHEN 'Omelette (2 eggs)' THEN 'egg'
  WHEN 'Chicken breast, grilled' THEN 'poultry'
  WHEN 'Chicken thigh, roasted' THEN 'poultry'
  WHEN 'Chicken wings, fried' THEN 'poultry'
  WHEN 'Beef steak, grilled' THEN 'meat'
  WHEN 'Ground beef, 85% lean' THEN 'meat'
  WHEN 'Pork chop, grilled' THEN 'meat'
  WHEN 'Bacon' THEN 'meat'
  WHEN 'Salmon, baked' THEN 'seafood'
  WHEN 'Tuna, canned in water' THEN 'seafood'
  WHEN 'Shrimp, steamed' THEN 'seafood'
  WHEN 'Tilapia, cooked' THEN 'seafood'
  WHEN 'Turkey breast, sliced' THEN 'poultry'
  WHEN 'Tofu, firm' THEN 'plant_protein'
  WHEN 'Tempeh' THEN 'plant_protein'
  WHEN 'Lentils, cooked' THEN 'plant_protein'
  WHEN 'Black beans, cooked' THEN 'plant_protein'
  WHEN 'Chickpeas, cooked' THEN 'plant_protein'
  WHEN 'Kidney beans, cooked' THEN 'plant_protein'
  WHEN 'Edamame' THEN 'plant_protein'
  WHEN 'Hummus' THEN 'plant_protein'
  WHEN 'White rice, cooked' THEN 'grain'
  WHEN 'Brown rice, cooked' THEN 'grain'
  WHEN 'Quinoa, cooked' THEN 'grain'
  WHEN 'Pasta, cooked' THEN 'grain'
  WHEN 'Spaghetti with tomato sauce' THEN 'dish'
  WHEN 'Mac and cheese' THEN 'dish'
  WHEN 'Ramen, instant' THEN 'noodles'
  WHEN 'Bread, white' THEN 'bread'
  WHEN 'Bread, whole wheat' THEN 'bread'
  WHEN 'Bagel, plain' THEN 'bread'
  WHEN 'Croissant' THEN 'bread'
  WHEN 'Tortilla, flour' THEN 'bread'
  WHEN 'Pancakes' THEN 'breakfast'
  WHEN 'French toast' THEN 'breakfast'
  WHEN 'Waffles' THEN 'breakfast'
  WHEN 'Oatmeal, cooked' THEN 'breakfast'
  WHEN 'Breakfast cereal, flakes' THEN 'breakfast'
  WHEN 'Granola' THEN 'breakfast'
  WHEN 'Milk, whole' THEN 'dairy'
  WHEN 'Milk, skim' THEN 'dairy'
  WHEN 'Almond milk, unsweetened' THEN 'drink'
  WHEN 'Greek yogurt, plain' THEN 'dairy'
  WHEN 'Yogurt, fruit-flavored' THEN 'dairy'
  WHEN 'Cheddar cheese' THEN 'dairy'
  WHEN 'Mozzarella' THEN 'dairy'
  WHEN 'Cottage cheese' THEN 'dairy'
  WHEN 'Cream cheese' THEN 'dairy'
  WHEN 'Butter' THEN 'fat'
  WHEN 'Peanut butter' THEN 'nuts'
  WHEN 'Almonds' THEN 'nuts'
  WHEN 'Walnuts' THEN 'nuts'
  WHEN 'Cashews' THEN 'nuts'
  WHEN 'Mixed nuts' THEN 'nuts'
  WHEN 'Trail mix' THEN 'snack'
  WHEN 'Pizza, cheese' THEN 'fast_food'
  WHEN 'Cheeseburger' THEN 'fast_food'
  WHEN 'Beef burrito' THEN 'fast_food'
  WHEN 'Chicken taco' THEN 'fast_food'
  WHEN 'Chicken sandwich, fried' THEN 'fast_food'
  WHEN 'Hot dog' THEN 'fast_food'
  WHEN 'Club sandwich' THEN 'fast_food'
  WHEN 'Turkey sandwich' THEN 'fast_food'
  WHEN 'Sushi roll, salmon' THEN 'dish'
  WHEN 'Pad thai' THEN 'noodles'
  WHEN 'Fried rice' THEN 'grain'
  WHEN 'Chicken curry with rice' THEN 'dish'
  WHEN 'Caesar salad with chicken' THEN 'salad'
  WHEN 'Greek salad' THEN 'salad'
  WHEN 'French fries' THEN 'snack'
  WHEN 'Potato chips' THEN 'snack'
  WHEN 'Mashed potatoes' THEN 'vegetable'
  WHEN 'Baked potato' THEN 'vegetable'
  WHEN 'Sweet potato, baked' THEN 'vegetable'
  WHEN 'Corn on the cob' THEN 'vegetable'
  WHEN 'Broccoli, steamed' THEN 'vegetable'
  WHEN 'Carrots, raw' THEN 'vegetable'
  WHEN 'Mixed greens salad' THEN 'salad'
  WHEN 'Tomato soup' THEN 'soup'
  WHEN 'Chicken noodle soup' THEN 'soup'
  WHEN 'Chocolate chip cookie' THEN 'dessert'
  WHEN 'Brownie' THEN 'dessert'
  WHEN 'Ice cream, vanilla' THEN 'dessert'
  WHEN 'Donut, glazed' THEN 'dessert'
  WHEN 'Muffin, blueberry' THEN 'dessert'
  WHEN 'Cake, chocolate' THEN 'dessert'
  WHEN 'Energy bar' THEN 'snack'
  WHEN 'Protein shake, whey' THEN 'supplement'
  WHEN 'Protein bar' THEN 'supplement'
  WHEN 'Dark chocolate' THEN 'dessert'
  WHEN 'Honey' THEN 'sweetener'
  WHEN 'Black coffee' THEN 'drink'
  WHEN 'Latte' THEN 'drink'
  WHEN 'Orange juice' THEN 'drink'
  WHEN 'Cola' THEN 'drink'
  WHEN 'Diet cola' THEN 'drink'
  WHEN 'Beer' THEN 'drink'
  WHEN 'Red wine' THEN 'drink'
  WHEN 'Green smoothie' THEN 'drink'
  ELSE `category`
END
WHERE `category` IS NULL;

UPDATE `food_catalog`
SET `prep_method` = CASE `name`
  WHEN 'Banana' THEN 'raw'
  WHEN 'Apple' THEN 'raw'
  WHEN 'Orange' THEN 'raw'
  WHEN 'Strawberries' THEN 'raw'
  WHEN 'Blueberries' THEN 'raw'
  WHEN 'Grapes' THEN 'raw'
  WHEN 'Mango' THEN 'raw'
  WHEN 'Pineapple' THEN 'raw'
  WHEN 'Watermelon' THEN 'raw'
  WHEN 'Avocado' THEN 'raw'
  WHEN 'Raisins' THEN 'dried'
  WHEN 'Dates' THEN 'dried'
  WHEN 'Boiled egg' THEN 'boiled'
  WHEN 'Fried egg' THEN 'fried'
  WHEN 'Egg white' THEN 'boiled'
  WHEN 'Omelette (2 eggs)' THEN 'pan_fried'
  WHEN 'Chicken breast, grilled' THEN 'grilled'
  WHEN 'Chicken thigh, roasted' THEN 'roasted'
  WHEN 'Chicken wings, fried' THEN 'deep_fried'
  WHEN 'Beef steak, grilled' THEN 'grilled'
  WHEN 'Ground beef, 85% lean' THEN 'pan_fried'
  WHEN 'Pork chop, grilled' THEN 'grilled'
  WHEN 'Bacon' THEN 'fried'
  WHEN 'Salmon, baked' THEN 'baked'
  WHEN 'Tuna, canned in water' THEN 'canned'
  WHEN 'Shrimp, steamed' THEN 'steamed'
  WHEN 'Tilapia, cooked' THEN 'baked'
  WHEN 'Turkey breast, sliced' THEN 'processed'
  WHEN 'Tofu, firm' THEN 'raw'
  WHEN 'Tempeh' THEN 'fermented'
  WHEN 'Lentils, cooked' THEN 'boiled'
  WHEN 'Black beans, cooked' THEN 'boiled'
  WHEN 'Chickpeas, cooked' THEN 'boiled'
  WHEN 'Kidney beans, cooked' THEN 'boiled'
  WHEN 'Edamame' THEN 'boiled'
  WHEN 'Hummus' THEN 'blended'
  WHEN 'White rice, cooked' THEN 'boiled'
  WHEN 'Brown rice, cooked' THEN 'boiled'
  WHEN 'Quinoa, cooked' THEN 'boiled'
  WHEN 'Pasta, cooked' THEN 'boiled'
  WHEN 'Spaghetti with tomato sauce' THEN 'simmered'
  WHEN 'Mac and cheese' THEN 'baked'
  WHEN 'Ramen, instant' THEN 'boiled'
  WHEN 'Bread, white' THEN 'baked'
  WHEN 'Bread, whole wheat' THEN 'baked'
  WHEN 'Bagel, plain' THEN 'baked'
  WHEN 'Croissant' THEN 'baked'
  WHEN 'Tortilla, flour' THEN 'baked'
  WHEN 'Pancakes' THEN 'pan_fried'
  WHEN 'French toast' THEN 'pan_fried'
  WHEN 'Waffles' THEN 'baked'
  WHEN 'Oatmeal, cooked' THEN 'boiled'
  WHEN 'Breakfast cereal, flakes' THEN 'packaged'
  WHEN 'Granola' THEN 'baked'
  WHEN 'Milk, whole' THEN 'none'
  WHEN 'Milk, skim' THEN 'none'
  WHEN 'Almond milk, unsweetened' THEN 'none'
  WHEN 'Greek yogurt, plain' THEN 'none'
  WHEN 'Yogurt, fruit-flavored' THEN 'none'
  WHEN 'Cheddar cheese' THEN 'none'
  WHEN 'Mozzarella' THEN 'none'
  WHEN 'Cottage cheese' THEN 'none'
  WHEN 'Cream cheese' THEN 'none'
  WHEN 'Butter' THEN 'none'
  WHEN 'Peanut butter' THEN 'blended'
  WHEN 'Almonds' THEN 'raw'
  WHEN 'Walnuts' THEN 'raw'
  WHEN 'Cashews' THEN 'roasted'
  WHEN 'Mixed nuts' THEN 'roasted'
  WHEN 'Trail mix' THEN 'packaged'
  WHEN 'Pizza, cheese' THEN 'baked'
  WHEN 'Cheeseburger' THEN 'grilled'
  WHEN 'Beef burrito' THEN 'none'
  WHEN 'Chicken taco' THEN 'none'
  WHEN 'Chicken sandwich, fried' THEN 'deep_fried'
  WHEN 'Hot dog' THEN 'grilled'
  WHEN 'Club sandwich' THEN 'none'
  WHEN 'Turkey sandwich' THEN 'none'
  WHEN 'Sushi roll, salmon' THEN 'raw'
  WHEN 'Pad thai' THEN 'stir_fried'
  WHEN 'Fried rice' THEN 'stir_fried'
  WHEN 'Chicken curry with rice' THEN 'simmered'
  WHEN 'Caesar salad with chicken' THEN 'raw'
  WHEN 'Greek salad' THEN 'raw'
  WHEN 'French fries' THEN 'deep_fried'
  WHEN 'Potato chips' THEN 'deep_fried'
  WHEN 'Mashed potatoes' THEN 'boiled'
  WHEN 'Baked potato' THEN 'baked'
  WHEN 'Sweet potato, baked' THEN 'baked'
  WHEN 'Corn on the cob' THEN 'boiled'
  WHEN 'Broccoli, steamed' THEN 'steamed'
  WHEN 'Carrots, raw' THEN 'raw'
  WHEN 'Mixed greens salad' THEN 'raw'
  WHEN 'Tomato soup' THEN 'simmered'
  WHEN 'Chicken noodle soup' THEN 'simmered'
  WHEN 'Chocolate chip cookie' THEN 'baked'
  WHEN 'Brownie' THEN 'baked'
  WHEN 'Ice cream, vanilla' THEN 'frozen'
  WHEN 'Donut, glazed' THEN 'deep_fried'
  WHEN 'Muffin, blueberry' THEN 'baked'
  WHEN 'Cake, chocolate' THEN 'baked'
  WHEN 'Energy bar' THEN 'packaged'
  WHEN 'Protein shake, whey' THEN 'blended'
  WHEN 'Protein bar' THEN 'packaged'
  WHEN 'Dark chocolate' THEN 'packaged'
  WHEN 'Honey' THEN 'none'
  WHEN 'Black coffee' THEN 'brewed'
  WHEN 'Latte' THEN 'brewed'
  WHEN 'Orange juice' THEN 'none'
  WHEN 'Cola' THEN 'packaged'
  WHEN 'Diet cola' THEN 'packaged'
  WHEN 'Beer' THEN 'packaged'
  WHEN 'Red wine' THEN 'packaged'
  WHEN 'Green smoothie' THEN 'blended'
  ELSE `prep_method`
END
WHERE `prep_method` IS NULL;

UPDATE `food_catalog`
SET `description` = CASE `name`
  WHEN 'Banana' THEN 'Soft, sweet fruit rich in potassium. Quick energy before a workout.'
  WHEN 'Apple' THEN 'Crisp fruit with fiber in the skin that keeps you full longer.'
  WHEN 'Orange' THEN 'Juicy citrus fruit high in vitamin C.'
  WHEN 'Strawberries' THEN 'Low-calorie berries rich in vitamin C and antioxidants.'
  WHEN 'Blueberries' THEN 'Small berries packed with antioxidants.'
  WHEN 'Grapes' THEN 'Sweet, hydrating fruit. Easy to overeat, so watch the portion.'
  WHEN 'Mango' THEN 'Sweet tropical fruit (like the Philippine carabao mango) with vitamins A and C.'
  WHEN 'Pineapple' THEN 'Tangy tropical fruit with vitamin C and the enzyme bromelain.'
  WHEN 'Watermelon' THEN 'Mostly water, very light and refreshing after training.'
  WHEN 'Avocado' THEN 'Creamy fruit rich in healthy monounsaturated fat and fiber.'
  WHEN 'Raisins' THEN 'Dried grapes. Concentrated natural sugar in a small handful.'
  WHEN 'Dates' THEN 'Very sweet dried fruit. Fast carbs, best in small amounts.'
  WHEN 'Boiled egg' THEN 'Whole egg cooked in its shell with no added oil. Complete protein.'
  WHEN 'Fried egg' THEN 'Egg cooked in oil, which adds fat compared with boiled.'
  WHEN 'Egg white' THEN 'Almost pure protein with no fat.'
  WHEN 'Omelette (2 eggs)' THEN 'Beaten eggs cooked in a pan with a little oil or butter.'
  WHEN 'Chicken breast, grilled' THEN 'Lean, high-protein meat cooked without added oil.'
  WHEN 'Chicken thigh, roasted' THEN 'Juicier dark meat with more fat than breast.'
  WHEN 'Chicken wings, fried' THEN 'Breaded or battered wings fried in oil. High in fat and salt.'
  WHEN 'Beef steak, grilled' THEN 'Red meat high in protein, iron and zinc.'
  WHEN 'Ground beef, 85% lean' THEN 'Minced beef browned in a pan. Drain the fat to cut calories.'
  WHEN 'Pork chop, grilled' THEN 'Pork loin grilled without breading. Good protein.'
  WHEN 'Bacon' THEN 'Cured, salted pork belly. Small portion, lots of fat and sodium.'
  WHEN 'Salmon, baked' THEN 'Fatty fish rich in omega-3 fats and protein.'
  WHEN 'Tuna, canned in water' THEN 'Lean fish protein. Rinse it to reduce the salt.'
  WHEN 'Shrimp, steamed' THEN 'Very lean protein cooked without oil.'
  WHEN 'Tilapia, cooked' THEN 'Mild white fish, lean and high in protein.'
  WHEN 'Turkey breast, sliced' THEN 'Deli-style sliced turkey. Lean, but salty from curing.'
  WHEN 'Tofu, firm' THEN 'Soybean curd. Plant protein that takes on any flavor.'
  WHEN 'Tempeh' THEN 'Fermented soybean cake with protein and fiber.'
  WHEN 'Lentils, cooked' THEN 'Legume rich in protein, fiber and iron.'
  WHEN 'Black beans, cooked' THEN 'High-fiber beans with plant protein.'
  WHEN 'Chickpeas, cooked' THEN 'Garbanzo beans with protein and slow-digesting carbs.'
  WHEN 'Kidney beans, cooked' THEN 'Hearty beans with protein and fiber.'
  WHEN 'Edamame' THEN 'Young soybeans. One of the best plant proteins.'
  WHEN 'Hummus' THEN 'Chickpea and sesame dip with olive oil.'
  WHEN 'White rice, cooked' THEN 'Staple carbohydrate of most Filipino meals. Watch the number of cups.'
  WHEN 'Brown rice, cooked' THEN 'Whole-grain rice with more fiber than white rice.'
  WHEN 'Quinoa, cooked' THEN 'Seed-like grain with complete protein and fiber.'
  WHEN 'Pasta, cooked' THEN 'Plain boiled pasta. Calories depend mostly on the sauce.'
  WHEN 'Spaghetti with tomato sauce' THEN 'Pasta with tomato-based sauce.'
  WHEN 'Mac and cheese' THEN 'Pasta in cheese sauce. Rich in fat and sodium.'
  WHEN 'Ramen, instant' THEN 'Fried instant noodles with a seasoning packet. Very high in sodium. Use half the packet.'
  WHEN 'Bread, white' THEN 'Refined-flour bread. Digests quickly.'
  WHEN 'Bread, whole wheat' THEN 'Whole-grain bread with more fiber.'
  WHEN 'Bagel, plain' THEN 'Dense bread ring. About the carbs of 3 to 4 slices of bread.'
  WHEN 'Croissant' THEN 'Buttery, flaky pastry. High in saturated fat.'
  WHEN 'Tortilla, flour' THEN 'Flat wheat wrap used for burritos and tacos.'
  WHEN 'Pancakes' THEN 'Batter cakes cooked on a griddle. Syrup adds a lot of sugar.'
  WHEN 'French toast' THEN 'Egg-soaked bread fried in butter.'
  WHEN 'Waffles' THEN 'Crisp batter cakes. Toppings decide the sugar.'
  WHEN 'Oatmeal, cooked' THEN 'Whole oats cooked in water. Slow-release energy and fiber.'
  WHEN 'Breakfast cereal, flakes' THEN 'Ready-to-eat cereal. Check the label, many are sugary.'
  WHEN 'Granola' THEN 'Toasted oats with oil and sweetener. Calorie-dense.'
  WHEN 'Milk, whole' THEN 'Full-fat milk with protein and calcium. Sugar is natural lactose.'
  WHEN 'Milk, skim' THEN 'Fat-free milk with the same protein as whole milk.'
  WHEN 'Almond milk, unsweetened' THEN 'Low-calorie plant milk. Little protein.'
  WHEN 'Greek yogurt, plain' THEN 'Strained yogurt, very high in protein.'
  WHEN 'Yogurt, fruit-flavored' THEN 'Sweetened yogurt. Much of the carbs are added sugar.'
  WHEN 'Cheddar cheese' THEN 'Aged cheese with protein and calcium, but salty and fatty.'
  WHEN 'Mozzarella' THEN 'Mild, soft cheese.'
  WHEN 'Cottage cheese' THEN 'Soft cheese high in slow-digesting protein.'
  WHEN 'Cream cheese' THEN 'Spreadable cheese that is mostly fat.'
  WHEN 'Butter' THEN 'Dairy fat. Mostly saturated fat.'
  WHEN 'Peanut butter' THEN 'Ground peanuts. Healthy fats but calorie-dense.'
  WHEN 'Almonds' THEN 'Nuts with healthy fats, vitamin E and fiber.'
  WHEN 'Walnuts' THEN 'Nuts rich in omega-3 fats.'
  WHEN 'Cashews' THEN 'Creamy nuts with healthy fats.'
  WHEN 'Mixed nuts' THEN 'Roasted, often salted nut mix.'
  WHEN 'Trail mix' THEN 'Nuts, dried fruit and sometimes chocolate. Easy to overeat.'
  WHEN 'Pizza, cheese' THEN 'Bread base with tomato sauce and cheese. Salty.'
  WHEN 'Cheeseburger' THEN 'Beef patty, cheese and bun. High in fat and sodium.'
  WHEN 'Beef burrito' THEN 'Flour tortilla with beef, rice and beans.'
  WHEN 'Chicken taco' THEN 'Tortilla with chicken and toppings.'
  WHEN 'Chicken sandwich, fried' THEN 'Breaded fried chicken in a bun. Oily and salty.'
  WHEN 'Hot dog' THEN 'Processed sausage in a bun. High in sodium.'
  WHEN 'Club sandwich' THEN 'Layered sandwich with deli meat, bacon and mayo.'
  WHEN 'Turkey sandwich' THEN 'Deli turkey in bread. Salty from the processed meat.'
  WHEN 'Sushi roll, salmon' THEN 'Rice rolled with salmon and seaweed. Soy sauce adds sodium.'
  WHEN 'Pad thai' THEN 'Stir-fried rice noodles with a sweet-salty sauce.'
  WHEN 'Fried rice' THEN 'Rice stir-fried in oil with soy sauce.'
  WHEN 'Chicken curry with rice' THEN 'Chicken simmered in spiced curry sauce, served with rice.'
  WHEN 'Caesar salad with chicken' THEN 'Greens with chicken. The creamy dressing adds most of the fat.'
  WHEN 'Greek salad' THEN 'Vegetables with feta and olive oil.'
  WHEN 'French fries' THEN 'Potato strips deep-fried in oil. Oily and calorie-dense.'
  WHEN 'Potato chips' THEN 'Thin fried potato slices. Oily and salty.'
  WHEN 'Mashed potatoes' THEN 'Boiled potatoes mashed with butter and milk.'
  WHEN 'Baked potato' THEN 'Whole potato baked in its skin. Filling and low in fat.'
  WHEN 'Sweet potato, baked' THEN 'Kamote. Fiber, vitamin A and slow carbs.'
  WHEN 'Corn on the cob' THEN 'Boiled sweet corn. Fiber and carbs.'
  WHEN 'Broccoli, steamed' THEN 'Steamed green vegetable with fiber and vitamin C. Very low calorie.'
  WHEN 'Carrots, raw' THEN 'Crunchy vegetable rich in vitamin A.'
  WHEN 'Mixed greens salad' THEN 'Leafy greens. Almost no calories before dressing.'
  WHEN 'Tomato soup' THEN 'Smooth tomato soup. Canned versions are salty.'
  WHEN 'Chicken noodle soup' THEN 'Broth with chicken and noodles. Light but salty.'
  WHEN 'Chocolate chip cookie' THEN 'Butter cookie with chocolate chips.'
  WHEN 'Brownie' THEN 'Dense chocolate cake square. High in sugar.'
  WHEN 'Ice cream, vanilla' THEN 'Frozen dairy dessert with sugar and fat.'
  WHEN 'Donut, glazed' THEN 'Fried dough with sugar glaze. Oily and sugary.'
  WHEN 'Muffin, blueberry' THEN 'Bakery muffin. Closer to cake than bread.'
  WHEN 'Cake, chocolate' THEN 'Frosted chocolate cake. High in sugar.'
  WHEN 'Energy bar' THEN 'Packaged bar for quick energy.'
  WHEN 'Protein shake, whey' THEN 'Whey protein mixed with water. Fast protein after training.'
  WHEN 'Protein bar' THEN 'Packaged bar with added protein.'
  WHEN 'Dark chocolate' THEN 'Cocoa-rich chocolate (70%+). Less sugar than milk chocolate.'
  WHEN 'Honey' THEN 'Natural sweetener. Still counts as added sugar.'
  WHEN 'Black coffee' THEN 'Plain brewed coffee. Nearly zero calories.'
  WHEN 'Latte' THEN 'Espresso with steamed milk. Sugar comes from milk and syrups.'
  WHEN 'Orange juice' THEN 'Fruit juice without the fiber of whole fruit.'
  WHEN 'Cola' THEN 'Sugar-sweetened soft drink. About 10 teaspoons of sugar.'
  WHEN 'Diet cola' THEN 'Artificially sweetened soft drink with no calories.'
  WHEN 'Beer' THEN 'Alcoholic drink. Calories come mostly from alcohol.'
  WHEN 'Red wine' THEN 'Alcoholic drink. Calories come mostly from alcohol.'
  WHEN 'Green smoothie' THEN 'Blended fruit and greens.'
  ELSE `description`
END
WHERE `description` IS NULL;

INSERT IGNORE INTO `food_catalog`
  (`name`, `serving_label`, `serving_grams`, `calories`, `protein`, `carbs`, `fat`, `sugar`, `sodium`, `category`, `prep_method`, `description`) VALUES
('Chicken adobo', '1 cup (2 pcs)', 200, 380, 32, 4, 26, 2, 1100, 'dish', 'stewed', 'Chicken braised in soy sauce, vinegar, garlic and bay leaf. High in protein but salty from the soy sauce.'),
('Pork adobo', '1 cup', 200, 520, 28, 4, 44, 2, 1200, 'dish', 'stewed', 'Pork belly braised in soy sauce and vinegar. Rich, fatty and salty.'),
('Sinigang na baboy', '1 bowl', 400, 330, 24, 12, 20, 4, 1300, 'soup', 'simmered', 'Sour tamarind soup with pork, kangkong, radish and string beans.'),
('Sinigang na hipon', '1 bowl', 400, 180, 22, 12, 4, 4, 1200, 'soup', 'simmered', 'Sour tamarind soup with shrimp and vegetables. Light and lean.'),
('Tinolang manok', '1 bowl', 400, 260, 28, 10, 12, 3, 900, 'soup', 'simmered', 'Ginger chicken soup with green papaya and malunggay leaves. Light and protein-rich.'),
('Nilagang baka', '1 bowl', 400, 380, 30, 18, 20, 4, 900, 'soup', 'boiled', 'Boiled beef soup with potatoes, cabbage and pechay.'),
('Bulalo', '1 bowl', 400, 520, 34, 10, 38, 2, 1100, 'soup', 'boiled', 'Beef shank and bone-marrow soup with corn and cabbage. Rich and fatty.'),
('Kare-kare', '1 cup', 250, 520, 28, 14, 40, 5, 700, 'dish', 'stewed', 'Oxtail and vegetables in peanut sauce. The bagoong (shrimp paste) on the side adds a lot of sodium.'),
('Pork sisig', '1 cup', 150, 480, 22, 4, 42, 1, 900, 'dish', 'pan_fried', 'Chopped grilled pork face and ears sizzled with onion, chili and calamansi. Very oily.'),
('Lechon kawali', '100 g', 100, 430, 18, 0, 40, 0, 500, 'meat', 'deep_fried', 'Boiled then deep-fried pork belly. Crispy, oily and high in saturated fat.'),
('Lechon (roast pork)', '100 g', 100, 380, 22, 0, 32, 0, 600, 'meat', 'roasted', 'Whole spit-roasted pork with crispy skin. Festive and fatty.'),
('Crispy pata', '150 g', 150, 600, 30, 0, 53, 0, 700, 'meat', 'deep_fried', 'Deep-fried pork leg. One of the most oily Filipino dishes.'),
('Pork menudo', '1 cup', 250, 380, 22, 16, 25, 7, 1000, 'dish', 'stewed', 'Pork and liver stewed in tomato sauce with potatoes, carrots and raisins.'),
('Beef caldereta', '1 cup', 250, 420, 30, 14, 27, 6, 1000, 'dish', 'stewed', 'Beef stewed in tomato sauce with liver spread, potatoes and bell pepper.'),
('Chicken afritada', '1 cup', 250, 330, 26, 14, 18, 7, 900, 'dish', 'stewed', 'Chicken stewed in tomato sauce with potatoes, carrots and peppers.'),
('Beef mechado', '1 cup', 250, 400, 30, 12, 26, 6, 1000, 'dish', 'stewed', 'Beef braised in tomato and soy sauce.'),
('Bicol express', '1 cup', 200, 560, 18, 8, 50, 3, 900, 'dish', 'stewed', 'Pork in coconut milk with chili and shrimp paste. Very high in saturated fat.'),
('Laing', '1 cup', 180, 300, 8, 14, 25, 3, 700, 'vegetable', 'stewed', 'Dried taro leaves simmered in coconut milk with chili.'),
('Pinakbet', '1 cup', 200, 160, 8, 16, 8, 6, 800, 'vegetable', 'sauteed', 'Sauteed vegetables (squash, okra, eggplant, ampalaya) with shrimp paste.'),
('Ginisang monggo', '1 cup', 250, 260, 15, 34, 7, 3, 600, 'plant_protein', 'stewed', 'Mung bean stew with garlic and leafy greens. Good plant protein and fiber.'),
('Chopsuey', '1 cup', 200, 150, 10, 14, 6, 6, 700, 'vegetable', 'stir_fried', 'Stir-fried mixed vegetables with a little meat or quail eggs.'),
('Tortang talong', '1 piece', 150, 220, 10, 8, 16, 4, 400, 'dish', 'pan_fried', 'Grilled eggplant dipped in egg and pan-fried.'),
('Ginataang kalabasa at sitaw', '1 cup', 200, 250, 5, 18, 19, 7, 500, 'vegetable', 'stewed', 'Squash and string beans in coconut milk.'),
('Kangkong adobo', '1 cup', 150, 120, 4, 8, 8, 2, 700, 'vegetable', 'sauteed', 'Water spinach cooked adobo-style in soy and vinegar.'),
('Ginisang ampalaya with egg', '1 cup', 180, 170, 9, 8, 11, 3, 500, 'vegetable', 'sauteed', 'Bitter gourd sauteed with tomato and egg.'),
('Dinuguan', '1 cup', 250, 400, 30, 6, 28, 2, 1000, 'dish', 'stewed', 'Pork stewed in pork blood and vinegar. Rich in iron.'),
('Pancit canton', '1 cup', 200, 360, 14, 46, 13, 4, 1100, 'noodles', 'stir_fried', 'Stir-fried egg noodles with vegetables and meat.'),
('Pancit bihon', '1 cup', 200, 300, 12, 44, 8, 3, 900, 'noodles', 'stir_fried', 'Stir-fried rice noodles with vegetables and chicken.'),
('Pancit palabok', '1 plate', 300, 480, 18, 62, 18, 4, 1100, 'noodles', 'boiled', 'Rice noodles with shrimp sauce, egg, chicharon and tinapa flakes.'),
('Instant pancit canton', '1 pack', 80, 380, 7, 50, 17, 4, 1300, 'noodles', 'boiled', 'Packaged fried noodles. Very high in sodium.'),
('Pinoy spaghetti', '1 plate', 300, 520, 20, 70, 18, 18, 1000, 'noodles', 'simmered', 'Sweet-style spaghetti with banana ketchup and hotdog slices. High in sugar.'),
('Lumpiang shanghai', '5 pieces', 100, 320, 12, 22, 21, 2, 450, 'snack', 'deep_fried', 'Thin spring rolls with ground pork, deep-fried. Oily.'),
('Lumpiang sariwa', '1 roll', 200, 230, 7, 32, 8, 10, 450, 'vegetable', 'raw', 'Fresh vegetable spring roll with a sweet peanut-garlic sauce.'),
('Lumpiang gulay', '1 piece', 100, 190, 4, 22, 10, 3, 300, 'snack', 'deep_fried', 'Vegetable spring roll fried in oil.'),
('Tapsilog', '1 plate', 400, 720, 38, 72, 30, 6, 1400, 'breakfast', 'fried', 'Beef tapa, garlic fried rice (sinangag) and a fried egg.'),
('Longsilog', '1 plate', 380, 780, 26, 80, 38, 16, 1300, 'breakfast', 'fried', 'Sweet pork longganisa, garlic rice and fried egg. High in sugar and sodium.'),
('Tocilog', '1 plate', 380, 740, 28, 86, 30, 22, 1100, 'breakfast', 'fried', 'Sweet cured pork (tocino), garlic rice and fried egg.'),
('Bangsilog', '1 plate', 400, 700, 38, 70, 29, 1, 1000, 'breakfast', 'fried', 'Fried marinated milkfish (bangus), garlic rice and egg. Good omega-3 fats.'),
('Cornsilog', '1 plate', 350, 650, 25, 62, 33, 1, 1400, 'breakfast', 'fried', 'Corned beef, garlic rice and fried egg. Very salty.'),
('Garlic fried rice (sinangag)', '1 cup', 180, 300, 5, 50, 8, 0.2, 350, 'grain', 'stir_fried', 'Day-old rice fried with garlic and oil.'),
('Daing na bangus', '1/2 fish', 150, 300, 30, 2, 19, 0, 800, 'seafood', 'fried', 'Milkfish marinated in vinegar and garlic, then fried.'),
('Inihaw na bangus', '150 g', 150, 250, 32, 0, 13, 0, 150, 'seafood', 'grilled', 'Grilled milkfish stuffed with tomato and onion. Lean and rich in omega-3.'),
('Rellenong bangus', '1 slice', 150, 320, 22, 8, 22, 3, 650, 'seafood', 'fried', 'Deboned milkfish stuffed with its own flesh and vegetables, then fried.'),
('Fried tilapia', '1 whole', 200, 340, 40, 3, 18, 0, 400, 'seafood', 'fried', 'Whole tilapia fried in oil.'),
('Paksiw na isda', '1 piece', 200, 220, 30, 4, 9, 1, 900, 'seafood', 'simmered', 'Fish simmered in vinegar, garlic and ginger. No frying.'),
('Tuyo', '3 pieces', 30, 90, 18, 0, 2, 0, 1500, 'seafood', 'fried', 'Salted dried fish. Extremely high in sodium, so eat small amounts.'),
('Inihaw na liempo', '150 g', 150, 520, 26, 6, 44, 5, 700, 'meat', 'grilled', 'Grilled marinated pork belly. Grilled, but still very fatty.'),
('Chicken inasal', '1 leg quarter', 200, 400, 38, 3, 26, 2, 750, 'poultry', 'grilled', 'Bacolod-style chicken marinated in calamansi and annatto, then grilled.'),
('Pork barbecue', '2 sticks', 120, 320, 22, 14, 20, 12, 700, 'meat', 'grilled', 'Sweet soy-marinated grilled pork skewers. The glaze adds sugar.'),
('Filipino fried chicken', '1 thigh', 130, 330, 22, 10, 22, 0.5, 600, 'poultry', 'deep_fried', 'Seasoned chicken fried in oil, fast-food style.'),
('Filipino red hotdog', '1 piece', 45, 140, 5, 5, 11, 4, 500, 'meat', 'fried', 'Sweet red processed hotdog. High in sodium.'),
('Corned beef with rice', '1 plate', 350, 600, 25, 60, 28, 1, 1400, 'dish', 'sauteed', 'Canned corned beef sauteed with onion, served with rice.'),
('Arroz caldo', '1 bowl', 350, 330, 16, 46, 9, 1, 900, 'soup', 'simmered', 'Rice porridge with chicken, ginger and egg. Comforting and easy to digest.'),
('Lugaw', '1 bowl', 350, 180, 4, 38, 1, 0.3, 500, 'grain', 'boiled', 'Plain rice porridge. Light and gentle on the stomach.'),
('Goto', '1 bowl', 350, 340, 14, 40, 13, 1, 950, 'soup', 'simmered', 'Rice porridge with beef tripe and ginger.'),
('Champorado', '1 bowl', 300, 380, 7, 72, 8, 32, 150, 'dessert', 'boiled', 'Chocolate rice porridge, often topped with milk. High in sugar.'),
('Pandesal', '2 pieces', 60, 170, 5, 30, 3, 4, 280, 'bread', 'baked', 'Soft, slightly sweet breakfast bread rolls.'),
('Ensaymada', '1 piece', 80, 320, 6, 38, 16, 15, 230, 'bread', 'baked', 'Soft brioche topped with butter, sugar and cheese.'),
('Siopao asado', '1 piece', 150, 380, 14, 56, 11, 14, 650, 'snack', 'steamed', 'Steamed bun filled with sweet braised pork.'),
('Pork siomai', '4 pieces', 100, 220, 12, 14, 13, 2, 550, 'snack', 'steamed', 'Steamed pork dumplings. Soy sauce dip adds sodium.'),
('Kwek-kwek', '5 pieces', 100, 280, 9, 20, 18, 2, 300, 'snack', 'deep_fried', 'Quail eggs in orange batter, deep-fried street food.'),
('Fish balls', '10 pieces', 100, 220, 8, 22, 11, 3, 600, 'snack', 'deep_fried', 'Fried street-food fish balls, usually with sweet or spicy sauce.'),
('Chicharon', '1 oz', 28.3, 155, 17, 0, 9, 0, 520, 'snack', 'deep_fried', 'Deep-fried pork rind. Crunchy, oily and salty.'),
('Taho', '1 cup', 250, 200, 8, 38, 2, 28, 20, 'dessert', 'steamed', 'Silken tofu with arnibal (brown sugar syrup) and sago pearls.'),
('Turon', '1 piece', 90, 230, 1.5, 40, 8, 22, 10, 'dessert', 'deep_fried', 'Banana and jackfruit in a spring roll wrapper, fried with caramelized sugar.'),
('Banana cue', '1 stick', 150, 300, 1.5, 58, 8, 38, 5, 'dessert', 'deep_fried', 'Saba bananas deep-fried and coated in brown sugar.'),
('Kamote cue', '1 stick', 150, 280, 2, 50, 8, 26, 50, 'dessert', 'deep_fried', 'Sweet potato fried with brown sugar.'),
('Halo-halo', '1 glass', 350, 420, 7, 80, 9, 62, 120, 'dessert', 'frozen', 'Shaved ice with sweet beans, fruits, leche flan, ube and milk. Very high in sugar.'),
('Leche flan', '1 slice', 100, 280, 6, 40, 10, 38, 80, 'dessert', 'steamed', 'Steamed egg-and-milk custard with caramel.'),
('Bibingka', '1 piece', 120, 330, 7, 50, 12, 20, 300, 'dessert', 'baked', 'Rice cake baked in banana leaves, topped with salted egg and cheese.'),
('Puto', '3 pieces', 90, 200, 4, 42, 2, 14, 200, 'dessert', 'steamed', 'Steamed rice cakes. Low in fat.'),
('Kutsinta', '3 pieces', 90, 180, 1, 42, 0.5, 18, 60, 'dessert', 'steamed', 'Steamed brown rice cakes with grated coconut.'),
('Biko', '1 slice', 100, 290, 3, 52, 8, 26, 30, 'dessert', 'simmered', 'Sticky rice cooked in coconut milk and brown sugar.'),
('Buko juice', '1 glass', 240, 45, 1.7, 9, 0.5, 6, 250, 'drink', 'none', 'Fresh coconut water. Natural electrolytes for after training.'),
('Calamansi juice', '1 glass', 240, 90, 0.2, 24, 0, 21, 5, 'drink', 'none', 'Sweetened Philippine lime juice with vitamin C.'),
('Sago''t gulaman', '1 glass', 350, 190, 0, 48, 0, 40, 20, 'drink', 'none', 'Brown sugar drink with tapioca pearls and gelatin. Mostly sugar.');


-- ── from 054_free_plans.sql ──
UPDATE `plans` SET `price` = 0.00 WHERE `price` IS NULL OR `price` <> 0;


-- ── from 056_plan_images.sql ──
UPDATE `plans` SET `image_url` = CASE TRIM(`title`)
  WHEN 'Athletic Bodyweight Prep' THEN '/plans/athletic-bodyweight-prep.jpg'
  WHEN 'Bodyweight Basics' THEN '/plans/bodyweight-basics.jpg'
  WHEN 'Cardio Rhythm' THEN '/plans/cardio-rhythm.jpg'
  WHEN 'Cardio Surge' THEN '/plans/cardio-surge.jpg'
  WHEN 'Core Control' THEN '/plans/core-control.jpg'
  WHEN 'Desk Break Mobility' THEN '/plans/desk-break-mobility.jpg'
  WHEN 'Evening Stretch Routine' THEN '/plans/evening-stretch-routine.jpg'
  WHEN 'Everyday Strength Circuit' THEN '/plans/everyday-strength-circuit.jpg'
  WHEN 'Fat Loss Sprint' THEN '/plans/fat-loss-sprint.jpg'
  WHEN 'Foundations of Strength' THEN '/plans/foundations-of-strength.jpg'
  WHEN 'Full Body Conditioning' THEN '/plans/full-body-conditioning.jpg'
  WHEN 'Gentle Recovery Week' THEN '/plans/gentle-recovery-week.jpg'
  WHEN 'Hip Mobility Practice' THEN '/plans/hip-mobility-practice.jpg'
  WHEN 'Iron Forge Protocol' THEN '/plans/iron-forge-protocol.jpg'
  WHEN 'Lower Body Builder' THEN '/plans/lower-body-builder.jpg'
  WHEN 'Low Impact Cardio Start' THEN '/plans/low-impact-cardio-start.jpg'
  WHEN 'Mobility Reset' THEN '/plans/mobility-reset.jpg'
  WHEN 'Quick Conditioning Circuit' THEN '/plans/quick-conditioning-circuit.jpg'
  WHEN 'Steady Movement Habit' THEN '/plans/steady-movement-habit.jpg'
  WHEN 'Total Flexibility Flow' THEN '/plans/total-flexibility-flow.jpg'
  WHEN 'Upper Body Foundations' THEN '/plans/upper-body-foundations.jpg'
  ELSE `image_url`
END
WHERE `owner_user_id` IS NULL;


-- ── from 061_progression.sql ──
DROP TEMPORARY TABLE IF EXISTS seed_level_plans;

CREATE TEMPORARY TABLE seed_level_plans (seed_pk INT AUTO_INCREMENT PRIMARY KEY, 
  title VARCHAR(200), tag VARCHAR(100), intensity VARCHAR(50), weeks INT,
  minutes INT, session_key VARCHAR(30), description TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO seed_level_plans (title, tag, intensity, weeks, minutes, session_key, description) VALUES
('Advanced Strength Builder', 'Strength', 'Advanced', 4, 45, 'adv_strength',
 'Unlocked at Level 2. Higher-volume bodyweight strength with tempo work and longer holds. Warm up fully and keep perfect form on every rep.'),
('Elite Strength Block', 'Strength', 'Extreme', 4, 55, 'elite_strength',
 'Unlocked at Level 3. Demanding strength sessions with high volume and slow eccentrics. Stop a set early if your form breaks down.'),
('Elite Conditioning', 'Performance', 'Extreme', 2, 40, 'elite_conditioning',
 'Unlocked at Level 3. Hard conditioning intervals for experienced trainees. Includes jumping; swap in step-based versions if impact bothers your joints.');

INSERT INTO plans (name, title, tag, intensity, duration, target_focus, price, image_seed, description, duration_days, difficulty)
SELECT s.title, s.title, s.tag, s.intensity, CONCAT(s.weeks, IF(s.weeks = 1, ' Week', ' Weeks')),
       s.tag, 0.00, LOWER(REPLACE(s.title, ' ', '-')), s.description, s.weeks * 7, s.intensity
FROM seed_level_plans s
WHERE NOT EXISTS (
  SELECT 1 FROM plans p
  WHERE LOWER(TRIM(p.title)) = LOWER(TRIM(s.title)) OR LOWER(TRIM(p.name)) = LOWER(TRIM(s.title))
);

DROP TEMPORARY TABLE IF EXISTS seed_level_days;

CREATE TEMPORARY TABLE seed_level_days (n INT PRIMARY KEY) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO seed_level_days VALUES
(1),(2),(3),(4),(5),(6),(7),(8),(9),(10),(11),(12),(13),(14),
(15),(16),(17),(18),(19),(20),(21),(22),(23),(24),(25),(26),(27),(28);

INSERT IGNORE INTO plan_contents (plan_id, day_number, title, activity_type, description, duration_mins)
SELECT p.id, d.n,
       CONCAT('Day ', d.n, ' - ', CASE
         WHEN MOD(d.n - 1, 7) IN (3,6) THEN 'Rest'
         WHEN MOD(d.n - 1, 7) IN (1,5) THEN 'Mobility'
         ELSE 'Training' END),
       CASE WHEN MOD(d.n - 1, 7) IN (3,6) THEN 'Rest'
         WHEN MOD(d.n - 1, 7) IN (1,5) THEN 'Recovery'
         ELSE 'Workout' END,
       CASE WHEN MOD(d.n - 1, 7) IN (3,6) THEN 'Full rest. Sleep well and eat enough protein to recover.'
         WHEN MOD(d.n - 1, 7) IN (1,5) THEN 'Easy mobility to recover. Stay within a comfortable range.'
         ELSE 'Complete the full warm-up first. Work hard but stop each set before your form breaks down, then cool down.' END,
       CASE WHEN MOD(d.n - 1, 7) IN (3,6) THEN 0
         WHEN MOD(d.n - 1, 7) IN (1,5) THEN 15 ELSE s.minutes END
FROM seed_level_plans s JOIN plans p ON p.title = s.title
JOIN seed_level_days d ON d.n <= s.weeks * 7;

DROP TEMPORARY TABLE IF EXISTS seed_level_exercises;

CREATE TEMPORARY TABLE seed_level_exercises (seed_pk INT AUTO_INCREMENT PRIMARY KEY, 
  session_key VARCHAR(30), exercise_order INT, exercise_name VARCHAR(150),
  sets INT, reps VARCHAR(50), seconds INT, rest INT, notes VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO seed_level_exercises (session_key, exercise_order, exercise_name, sets, reps, seconds, rest, notes) VALUES
('adv_strength',1,'Bodyweight Squats',4,'20',NULL,60,'3-second lowering phase.'),
('adv_strength',2,'Push-Ups',4,'15',NULL,60,'Chest to fist height; full lockout.'),
('adv_strength',3,'Reverse Lunges',3,'12 each side',NULL,60,'Front knee tracks over the toes.'),
('adv_strength',4,'Glute Bridge',3,'20',NULL,45,'Pause 2 seconds at the top.'),
('adv_strength',5,'Plank',3,NULL,60,45,'Squeeze glutes; no sagging.'),
('elite_strength',1,'Bodyweight Squats',5,'25',NULL,75,'4-second lowering phase.'),
('elite_strength',2,'Push-Ups',5,'20',NULL,75,'Slow lowering; explode up.'),
('elite_strength',3,'Bulgarian Split Squats',4,'12 each side',NULL,75,'Rear foot on a sturdy chair.'),
('elite_strength',4,'Single-Leg Glute Bridge',4,'15 each side',NULL,60,'Hips stay level.'),
('elite_strength',5,'Plank',4,NULL,90,60,'Stop if your lower back aches.'),
('elite_strength',6,'Side Plank',3,NULL,45,45,'Each side.'),
('elite_conditioning',1,'Jumping Jacks',5,NULL,45,20,'Step jacks if impact bothers you.'),
('elite_conditioning',2,'Mountain Climbers',5,NULL,40,20,'Hips level with shoulders.'),
('elite_conditioning',3,'Bodyweight Squats',5,'25',NULL,30,'Fast but controlled.'),
('elite_conditioning',4,'High Knees',5,NULL,40,20,'March fast instead to reduce impact.'),
('elite_conditioning',5,'Push-Ups',4,'15',NULL,30,'Knees down if form slips.'),
('mobility',1,'Cat-Cow',2,'8',NULL,20,'Move with your breath.'),
('mobility',2,'Hip Circles',2,'8 each direction',NULL,20,'Use a comfortable range.'),
('mobility',3,'Hamstring Stretch',2,NULL,30,20,'Hold each side without bouncing.'),
('mobility',4,'Deep Breathing',1,NULL,60,NULL,'Breathe slowly and comfortably.');

INSERT INTO plan_exercises (plan_content_id, exercise_order, exercise_name, sets, reps, duration_seconds, rest_seconds, notes)
SELECT d.id, e.exercise_order, e.exercise_name, e.sets, e.reps, e.seconds, e.rest, e.notes
FROM seed_level_plans s JOIN plans p ON p.title = s.title
JOIN plan_contents d ON d.plan_id = p.id
JOIN seed_level_exercises e ON e.session_key = IF(d.activity_type = 'Recovery', 'mobility', s.session_key)
WHERE d.activity_type <> 'Rest'
  AND NOT EXISTS (SELECT 1 FROM plan_exercises x WHERE x.plan_content_id = d.id);

DROP TEMPORARY TABLE seed_level_exercises;

DROP TEMPORARY TABLE seed_level_days;

DROP TEMPORARY TABLE seed_level_plans;


-- ── from 065_seed_original_plan_content.sql ──
INSERT INTO plan_contents (plan_id, day_number, title, activity_type, description, duration_mins)
SELECT p.id, v.day_number, v.title, v.activity_type, v.description, v.duration_mins
FROM plans p
JOIN (
SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 'Week 1: Full-Body Strength A' AS title, 'Strength' AS activity_type, 'Squat, bench press, and bent-over row at light, controlled loads to groove the core movement patterns.' AS description, 45 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 'Week 1: Mobility & Core' AS title, 'Mobility' AS activity_type, 'Hip, shoulder, and ankle mobility drills paired with a basic anti-rotation core circuit.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 'Week 1: Full-Body Strength B' AS title, 'Strength' AS activity_type, 'Deadlift, overhead press, and pull-up (or assisted row) variations focusing on bracing and bar path.' AS description, 45 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 'Week 1: Active Recovery Walk' AS title, 'Recovery' AS activity_type, 'A brisk outdoor or treadmill walk to promote blood flow and aid recovery between lifting days.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 'Week 1: Full-Body Strength C' AS title, 'Strength' AS activity_type, 'Front squat, incline press, and single-arm row to round out weekly volume with fresh angles.' AS description, 45 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 'Week 1: Conditioning Circuit' AS title, 'Cardio' AS activity_type, 'Light kettlebell or bodyweight circuit to build work capacity without interfering with strength gains.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 7 AS day_number, 'Week 1: Rest Day' AS title, 'Recovery' AS activity_type, 'Full rest. Prioritize sleep, hydration, and protein intake to support muscle repair.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 'Week 2: Full-Body Strength A' AS title, 'Strength' AS activity_type, 'Squat, bench press, and bent-over row at light, controlled loads to groove the core movement patterns.' AS description, 45 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 'Week 2: Mobility & Core' AS title, 'Mobility' AS activity_type, 'Hip, shoulder, and ankle mobility drills paired with a basic anti-rotation core circuit.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 'Week 2: Full-Body Strength B' AS title, 'Strength' AS activity_type, 'Deadlift, overhead press, and pull-up (or assisted row) variations focusing on bracing and bar path.' AS description, 45 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 'Week 2: Active Recovery Walk' AS title, 'Recovery' AS activity_type, 'A brisk outdoor or treadmill walk to promote blood flow and aid recovery between lifting days.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 'Week 2: Full-Body Strength C' AS title, 'Strength' AS activity_type, 'Front squat, incline press, and single-arm row to round out weekly volume with fresh angles.' AS description, 45 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 'Week 2: Conditioning Circuit' AS title, 'Cardio' AS activity_type, 'Light kettlebell or bodyweight circuit to build work capacity without interfering with strength gains.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 14 AS day_number, 'Week 2: Rest Day' AS title, 'Recovery' AS activity_type, 'Full rest. Prioritize sleep, hydration, and protein intake to support muscle repair.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 'Week 3: Full-Body Strength A' AS title, 'Strength' AS activity_type, 'Squat, bench press, and bent-over row at light, controlled loads to groove the core movement patterns.' AS description, 45 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 'Week 3: Mobility & Core' AS title, 'Mobility' AS activity_type, 'Hip, shoulder, and ankle mobility drills paired with a basic anti-rotation core circuit.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 'Week 3: Full-Body Strength B' AS title, 'Strength' AS activity_type, 'Deadlift, overhead press, and pull-up (or assisted row) variations focusing on bracing and bar path.' AS description, 45 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 18 AS day_number, 'Week 3: Active Recovery Walk' AS title, 'Recovery' AS activity_type, 'A brisk outdoor or treadmill walk to promote blood flow and aid recovery between lifting days.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 19 AS day_number, 'Week 3: Full-Body Strength C' AS title, 'Strength' AS activity_type, 'Front squat, incline press, and single-arm row to round out weekly volume with fresh angles.' AS description, 45 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 20 AS day_number, 'Week 3: Conditioning Circuit' AS title, 'Cardio' AS activity_type, 'Light kettlebell or bodyweight circuit to build work capacity without interfering with strength gains.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 21 AS day_number, 'Week 3: Rest Day' AS title, 'Recovery' AS activity_type, 'Full rest. Prioritize sleep, hydration, and protein intake to support muscle repair.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 'Week 4: Full-Body Strength A' AS title, 'Strength' AS activity_type, 'Squat, bench press, and bent-over row at light, controlled loads to groove the core movement patterns.' AS description, 45 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 'Week 4: Mobility & Core' AS title, 'Mobility' AS activity_type, 'Hip, shoulder, and ankle mobility drills paired with a basic anti-rotation core circuit.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 'Week 4: Full-Body Strength B' AS title, 'Strength' AS activity_type, 'Deadlift, overhead press, and pull-up (or assisted row) variations focusing on bracing and bar path.' AS description, 45 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 25 AS day_number, 'Week 4: Active Recovery Walk' AS title, 'Recovery' AS activity_type, 'A brisk outdoor or treadmill walk to promote blood flow and aid recovery between lifting days.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 26 AS day_number, 'Week 4: Full-Body Strength C' AS title, 'Strength' AS activity_type, 'Front squat, incline press, and single-arm row to round out weekly volume with fresh angles.' AS description, 45 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 27 AS day_number, 'Week 4: Conditioning Circuit' AS title, 'Cardio' AS activity_type, 'Light kettlebell or bodyweight circuit to build work capacity without interfering with strength gains.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 28 AS day_number, 'Week 4: Rest Day' AS title, 'Recovery' AS activity_type, 'Full rest. Prioritize sleep, hydration, and protein intake to support muscle repair.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 'Week 1: Push Day - Chest/Shoulders/Triceps' AS title, 'Strength' AS activity_type, 'Heavy bench press, overhead press, and dip variations followed by isolation work to failure.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 'Week 1: Pull Day - Back/Biceps' AS title, 'Strength' AS activity_type, 'Weighted pull-ups, barbell rows, and deadlift variations with a biceps finisher superset.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 'Week 1: Leg Day - Quads/Hamstrings/Glutes' AS title, 'Strength' AS activity_type, 'Back squat or front squat as the primary lift, followed by Romanian deadlifts and accessory leg work.' AS description, 65 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 'Week 1: Active Recovery & Mobility' AS title, 'Mobility' AS activity_type, 'Foam rolling, hip and thoracic mobility work, and light cardio to flush fatigue before the next push.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 'Week 1: Upper Body Hypertrophy' AS title, 'Strength' AS activity_type, 'Moderate-load, high-volume upper body supersets targeting chest, back, and shoulders.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 'Week 1: Lower Body & Core' AS title, 'Strength' AS activity_type, 'Lunges, leg press, and weighted core circuit to close out the training week with volume.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 7 AS day_number, 'Week 1: Rest Day' AS title, 'Recovery' AS activity_type, 'Complete rest. This is where the growth happens - eat, sleep, and let the muscle rebuild.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 'Week 2: Push Day - Chest/Shoulders/Triceps' AS title, 'Strength' AS activity_type, 'Heavy bench press, overhead press, and dip variations followed by isolation work to failure.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 'Week 2: Pull Day - Back/Biceps' AS title, 'Strength' AS activity_type, 'Weighted pull-ups, barbell rows, and deadlift variations with a biceps finisher superset.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 'Week 2: Leg Day - Quads/Hamstrings/Glutes' AS title, 'Strength' AS activity_type, 'Back squat or front squat as the primary lift, followed by Romanian deadlifts and accessory leg work.' AS description, 65 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 'Week 2: Active Recovery & Mobility' AS title, 'Mobility' AS activity_type, 'Foam rolling, hip and thoracic mobility work, and light cardio to flush fatigue before the next push.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 'Week 2: Upper Body Hypertrophy' AS title, 'Strength' AS activity_type, 'Moderate-load, high-volume upper body supersets targeting chest, back, and shoulders.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 'Week 2: Lower Body & Core' AS title, 'Strength' AS activity_type, 'Lunges, leg press, and weighted core circuit to close out the training week with volume.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 14 AS day_number, 'Week 2: Rest Day' AS title, 'Recovery' AS activity_type, 'Complete rest. This is where the growth happens - eat, sleep, and let the muscle rebuild.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 'Week 3: Push Day - Chest/Shoulders/Triceps' AS title, 'Strength' AS activity_type, 'Heavy bench press, overhead press, and dip variations followed by isolation work to failure.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 'Week 3: Pull Day - Back/Biceps' AS title, 'Strength' AS activity_type, 'Weighted pull-ups, barbell rows, and deadlift variations with a biceps finisher superset.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 'Week 3: Leg Day - Quads/Hamstrings/Glutes' AS title, 'Strength' AS activity_type, 'Back squat or front squat as the primary lift, followed by Romanian deadlifts and accessory leg work.' AS description, 65 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 18 AS day_number, 'Week 3: Active Recovery & Mobility' AS title, 'Mobility' AS activity_type, 'Foam rolling, hip and thoracic mobility work, and light cardio to flush fatigue before the next push.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 19 AS day_number, 'Week 3: Upper Body Hypertrophy' AS title, 'Strength' AS activity_type, 'Moderate-load, high-volume upper body supersets targeting chest, back, and shoulders.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 20 AS day_number, 'Week 3: Lower Body & Core' AS title, 'Strength' AS activity_type, 'Lunges, leg press, and weighted core circuit to close out the training week with volume.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 21 AS day_number, 'Week 3: Rest Day' AS title, 'Recovery' AS activity_type, 'Complete rest. This is where the growth happens - eat, sleep, and let the muscle rebuild.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 'Week 4: Push Day - Chest/Shoulders/Triceps' AS title, 'Strength' AS activity_type, 'Heavy bench press, overhead press, and dip variations followed by isolation work to failure.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 'Week 4: Pull Day - Back/Biceps' AS title, 'Strength' AS activity_type, 'Weighted pull-ups, barbell rows, and deadlift variations with a biceps finisher superset.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 'Week 4: Leg Day - Quads/Hamstrings/Glutes' AS title, 'Strength' AS activity_type, 'Back squat or front squat as the primary lift, followed by Romanian deadlifts and accessory leg work.' AS description, 65 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 25 AS day_number, 'Week 4: Active Recovery & Mobility' AS title, 'Mobility' AS activity_type, 'Foam rolling, hip and thoracic mobility work, and light cardio to flush fatigue before the next push.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 26 AS day_number, 'Week 4: Upper Body Hypertrophy' AS title, 'Strength' AS activity_type, 'Moderate-load, high-volume upper body supersets targeting chest, back, and shoulders.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 27 AS day_number, 'Week 4: Lower Body & Core' AS title, 'Strength' AS activity_type, 'Lunges, leg press, and weighted core circuit to close out the training week with volume.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 28 AS day_number, 'Week 4: Rest Day' AS title, 'Recovery' AS activity_type, 'Complete rest. This is where the growth happens - eat, sleep, and let the muscle rebuild.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 29 AS day_number, 'Week 5: Push Day - Chest/Shoulders/Triceps' AS title, 'Strength' AS activity_type, 'Heavy bench press, overhead press, and dip variations followed by isolation work to failure.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 30 AS day_number, 'Week 5: Pull Day - Back/Biceps' AS title, 'Strength' AS activity_type, 'Weighted pull-ups, barbell rows, and deadlift variations with a biceps finisher superset.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 31 AS day_number, 'Week 5: Leg Day - Quads/Hamstrings/Glutes' AS title, 'Strength' AS activity_type, 'Back squat or front squat as the primary lift, followed by Romanian deadlifts and accessory leg work.' AS description, 65 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 32 AS day_number, 'Week 5: Active Recovery & Mobility' AS title, 'Mobility' AS activity_type, 'Foam rolling, hip and thoracic mobility work, and light cardio to flush fatigue before the next push.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 33 AS day_number, 'Week 5: Upper Body Hypertrophy' AS title, 'Strength' AS activity_type, 'Moderate-load, high-volume upper body supersets targeting chest, back, and shoulders.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 34 AS day_number, 'Week 5: Lower Body & Core' AS title, 'Strength' AS activity_type, 'Lunges, leg press, and weighted core circuit to close out the training week with volume.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 35 AS day_number, 'Week 5: Rest Day' AS title, 'Recovery' AS activity_type, 'Complete rest. This is where the growth happens - eat, sleep, and let the muscle rebuild.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 36 AS day_number, 'Week 6: Push Day - Chest/Shoulders/Triceps' AS title, 'Strength' AS activity_type, 'Heavy bench press, overhead press, and dip variations followed by isolation work to failure.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 37 AS day_number, 'Week 6: Pull Day - Back/Biceps' AS title, 'Strength' AS activity_type, 'Weighted pull-ups, barbell rows, and deadlift variations with a biceps finisher superset.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 38 AS day_number, 'Week 6: Leg Day - Quads/Hamstrings/Glutes' AS title, 'Strength' AS activity_type, 'Back squat or front squat as the primary lift, followed by Romanian deadlifts and accessory leg work.' AS description, 65 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 39 AS day_number, 'Week 6: Active Recovery & Mobility' AS title, 'Mobility' AS activity_type, 'Foam rolling, hip and thoracic mobility work, and light cardio to flush fatigue before the next push.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 40 AS day_number, 'Week 6: Upper Body Hypertrophy' AS title, 'Strength' AS activity_type, 'Moderate-load, high-volume upper body supersets targeting chest, back, and shoulders.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 41 AS day_number, 'Week 6: Lower Body & Core' AS title, 'Strength' AS activity_type, 'Lunges, leg press, and weighted core circuit to close out the training week with volume.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 42 AS day_number, 'Week 6: Rest Day' AS title, 'Recovery' AS activity_type, 'Complete rest. This is where the growth happens - eat, sleep, and let the muscle rebuild.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 43 AS day_number, 'Week 7: Push Day - Chest/Shoulders/Triceps' AS title, 'Strength' AS activity_type, 'Heavy bench press, overhead press, and dip variations followed by isolation work to failure.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 44 AS day_number, 'Week 7: Pull Day - Back/Biceps' AS title, 'Strength' AS activity_type, 'Weighted pull-ups, barbell rows, and deadlift variations with a biceps finisher superset.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 45 AS day_number, 'Week 7: Leg Day - Quads/Hamstrings/Glutes' AS title, 'Strength' AS activity_type, 'Back squat or front squat as the primary lift, followed by Romanian deadlifts and accessory leg work.' AS description, 65 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 46 AS day_number, 'Week 7: Active Recovery & Mobility' AS title, 'Mobility' AS activity_type, 'Foam rolling, hip and thoracic mobility work, and light cardio to flush fatigue before the next push.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 47 AS day_number, 'Week 7: Upper Body Hypertrophy' AS title, 'Strength' AS activity_type, 'Moderate-load, high-volume upper body supersets targeting chest, back, and shoulders.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 48 AS day_number, 'Week 7: Lower Body & Core' AS title, 'Strength' AS activity_type, 'Lunges, leg press, and weighted core circuit to close out the training week with volume.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 49 AS day_number, 'Week 7: Rest Day' AS title, 'Recovery' AS activity_type, 'Complete rest. This is where the growth happens - eat, sleep, and let the muscle rebuild.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 50 AS day_number, 'Week 8: Push Day - Chest/Shoulders/Triceps' AS title, 'Strength' AS activity_type, 'Heavy bench press, overhead press, and dip variations followed by isolation work to failure.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 51 AS day_number, 'Week 8: Pull Day - Back/Biceps' AS title, 'Strength' AS activity_type, 'Weighted pull-ups, barbell rows, and deadlift variations with a biceps finisher superset.' AS description, 60 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 52 AS day_number, 'Week 8: Leg Day - Quads/Hamstrings/Glutes' AS title, 'Strength' AS activity_type, 'Back squat or front squat as the primary lift, followed by Romanian deadlifts and accessory leg work.' AS description, 65 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 53 AS day_number, 'Week 8: Active Recovery & Mobility' AS title, 'Mobility' AS activity_type, 'Foam rolling, hip and thoracic mobility work, and light cardio to flush fatigue before the next push.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 54 AS day_number, 'Week 8: Upper Body Hypertrophy' AS title, 'Strength' AS activity_type, 'Moderate-load, high-volume upper body supersets targeting chest, back, and shoulders.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 55 AS day_number, 'Week 8: Lower Body & Core' AS title, 'Strength' AS activity_type, 'Lunges, leg press, and weighted core circuit to close out the training week with volume.' AS description, 55 AS duration_mins
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 56 AS day_number, 'Week 8: Rest Day' AS title, 'Recovery' AS activity_type, 'Complete rest. This is where the growth happens - eat, sleep, and let the muscle rebuild.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 'Week 1: Full-Body HIIT Circuit' AS title, 'HIIT' AS activity_type, '40 seconds work / 20 seconds rest full-body circuit combining squats, push-ups, and mountain climbers.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 'Week 1: Steady-State Cardio' AS title, 'Cardio' AS activity_type, 'Sustained moderate-pace cardio (jog, bike, or row) to build an aerobic base for fat oxidation.' AS description, 35 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 'Week 1: Lower-Body Burner Circuit' AS title, 'HIIT' AS activity_type, 'Jump squats, lunges, and glute bridges in a fast-paced circuit to spike heart rate and burn calories.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 'Week 1: Active Recovery Walk' AS title, 'Recovery' AS activity_type, 'An easy-paced walk to support recovery while still keeping daily activity levels elevated.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 'Week 1: Upper-Body & Core Circuit' AS title, 'HIIT' AS activity_type, 'Push-ups, plank variations, and battle-rope or band work in a high-intensity superset format.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 'Week 1: Interval Sprints' AS title, 'Cardio' AS activity_type, 'Short, hard sprint intervals with full recovery between rounds to maximize calorie burn.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 7 AS day_number, 'Week 1: Rest & Recharge' AS title, 'Recovery' AS activity_type, 'A full rest day to let the nervous system recover from the week''s high-intensity work.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 'Week 2: Full-Body HIIT Circuit' AS title, 'HIIT' AS activity_type, '40 seconds work / 20 seconds rest full-body circuit combining squats, push-ups, and mountain climbers.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 'Week 2: Steady-State Cardio' AS title, 'Cardio' AS activity_type, 'Sustained moderate-pace cardio (jog, bike, or row) to build an aerobic base for fat oxidation.' AS description, 35 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 'Week 2: Lower-Body Burner Circuit' AS title, 'HIIT' AS activity_type, 'Jump squats, lunges, and glute bridges in a fast-paced circuit to spike heart rate and burn calories.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 'Week 2: Active Recovery Walk' AS title, 'Recovery' AS activity_type, 'An easy-paced walk to support recovery while still keeping daily activity levels elevated.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 'Week 2: Upper-Body & Core Circuit' AS title, 'HIIT' AS activity_type, 'Push-ups, plank variations, and battle-rope or band work in a high-intensity superset format.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 'Week 2: Interval Sprints' AS title, 'Cardio' AS activity_type, 'Short, hard sprint intervals with full recovery between rounds to maximize calorie burn.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 14 AS day_number, 'Week 2: Rest & Recharge' AS title, 'Recovery' AS activity_type, 'A full rest day to let the nervous system recover from the week''s high-intensity work.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 'Week 1: Easy Aerobic Base' AS title, 'Cardio' AS activity_type, 'Low-intensity run, row, or bike session designed to build aerobic base without accumulating fatigue.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 'Week 1: Tempo Intervals' AS title, 'Cardio' AS activity_type, 'Comfortably-hard tempo intervals to push lactate threshold and improve sustained pace.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 'Week 1: Cross-Train Session' AS title, 'Cardio' AS activity_type, 'A change of modality (bike or row) to build fitness while reducing repetitive impact stress.' AS description, 35 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 'Week 1: Mobility & Stretch' AS title, 'Mobility' AS activity_type, 'Lower-body and hip mobility work to keep joints healthy under increasing training volume.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 'Week 1: Long Steady Endurance' AS title, 'Cardio' AS activity_type, 'An extended steady-pace session to build endurance capacity and mental toughness.' AS description, 40 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 'Week 1: Hill or Resistance Intervals' AS title, 'Cardio' AS activity_type, 'Uphill or resisted intervals to build power and strength alongside aerobic capacity.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 7 AS day_number, 'Week 1: Rest Day' AS title, 'Recovery' AS activity_type, 'Full rest to allow the cardiovascular system to adapt to the week''s training load.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 'Week 2: Easy Aerobic Base' AS title, 'Cardio' AS activity_type, 'Low-intensity run, row, or bike session designed to build aerobic base without accumulating fatigue.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 'Week 2: Tempo Intervals' AS title, 'Cardio' AS activity_type, 'Comfortably-hard tempo intervals to push lactate threshold and improve sustained pace.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 'Week 2: Cross-Train Session' AS title, 'Cardio' AS activity_type, 'A change of modality (bike or row) to build fitness while reducing repetitive impact stress.' AS description, 35 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 'Week 2: Mobility & Stretch' AS title, 'Mobility' AS activity_type, 'Lower-body and hip mobility work to keep joints healthy under increasing training volume.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 'Week 2: Long Steady Endurance' AS title, 'Cardio' AS activity_type, 'An extended steady-pace session to build endurance capacity and mental toughness.' AS description, 40 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 'Week 2: Hill or Resistance Intervals' AS title, 'Cardio' AS activity_type, 'Uphill or resisted intervals to build power and strength alongside aerobic capacity.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 14 AS day_number, 'Week 2: Rest Day' AS title, 'Recovery' AS activity_type, 'Full rest to allow the cardiovascular system to adapt to the week''s training load.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 'Week 3: Easy Aerobic Base' AS title, 'Cardio' AS activity_type, 'Low-intensity run, row, or bike session designed to build aerobic base without accumulating fatigue.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 'Week 3: Tempo Intervals' AS title, 'Cardio' AS activity_type, 'Comfortably-hard tempo intervals to push lactate threshold and improve sustained pace.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 'Week 3: Cross-Train Session' AS title, 'Cardio' AS activity_type, 'A change of modality (bike or row) to build fitness while reducing repetitive impact stress.' AS description, 35 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 18 AS day_number, 'Week 3: Mobility & Stretch' AS title, 'Mobility' AS activity_type, 'Lower-body and hip mobility work to keep joints healthy under increasing training volume.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 19 AS day_number, 'Week 3: Long Steady Endurance' AS title, 'Cardio' AS activity_type, 'An extended steady-pace session to build endurance capacity and mental toughness.' AS description, 40 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 20 AS day_number, 'Week 3: Hill or Resistance Intervals' AS title, 'Cardio' AS activity_type, 'Uphill or resisted intervals to build power and strength alongside aerobic capacity.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 21 AS day_number, 'Week 3: Rest Day' AS title, 'Recovery' AS activity_type, 'Full rest to allow the cardiovascular system to adapt to the week''s training load.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 'Week 4: Easy Aerobic Base' AS title, 'Cardio' AS activity_type, 'Low-intensity run, row, or bike session designed to build aerobic base without accumulating fatigue.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 'Week 4: Tempo Intervals' AS title, 'Cardio' AS activity_type, 'Comfortably-hard tempo intervals to push lactate threshold and improve sustained pace.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 'Week 4: Cross-Train Session' AS title, 'Cardio' AS activity_type, 'A change of modality (bike or row) to build fitness while reducing repetitive impact stress.' AS description, 35 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 25 AS day_number, 'Week 4: Mobility & Stretch' AS title, 'Mobility' AS activity_type, 'Lower-body and hip mobility work to keep joints healthy under increasing training volume.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 26 AS day_number, 'Week 4: Long Steady Endurance' AS title, 'Cardio' AS activity_type, 'An extended steady-pace session to build endurance capacity and mental toughness.' AS description, 40 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 27 AS day_number, 'Week 4: Hill or Resistance Intervals' AS title, 'Cardio' AS activity_type, 'Uphill or resisted intervals to build power and strength alongside aerobic capacity.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 28 AS day_number, 'Week 4: Rest Day' AS title, 'Recovery' AS activity_type, 'Full rest to allow the cardiovascular system to adapt to the week''s training load.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Mobility Reset' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 'Morning Mobility Wake-Up' AS title, 'Mobility' AS activity_type, 'A gentle full-body flow to open up the joints and get blood flowing before the day starts.' AS description, 15 AS duration_mins
UNION ALL SELECT 'Mobility Reset' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 'Hip Opener Flow' AS title, 'Mobility' AS activity_type, 'Targeted hip flexor, glute, and adductor stretches to counter the effects of prolonged sitting.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Mobility Reset' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 'Active Recovery Walk' AS title, 'Recovery' AS activity_type, 'A relaxed-pace walk paired with deep breathing to promote circulation without adding fatigue.' AS description, 30 AS duration_mins
UNION ALL SELECT 'Mobility Reset' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 'Shoulder & Spine Reset' AS title, 'Mobility' AS activity_type, 'Thoracic rotations and shoulder circles to restore upper-body range of motion.' AS description, 18 AS duration_mins
UNION ALL SELECT 'Mobility Reset' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 'Foam Rolling & Breathwork' AS title, 'Recovery' AS activity_type, 'Self-myofascial release on major muscle groups followed by five minutes of diaphragmatic breathing.' AS description, 15 AS duration_mins
UNION ALL SELECT 'Mobility Reset' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 'Full-Body Stretch Flow' AS title, 'Mobility' AS activity_type, 'A slow, continuous stretch sequence covering every major muscle group.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Mobility Reset' COLLATE utf8mb4_unicode_ci AS ptitle, 7 AS day_number, 'Rest & Reflect' AS title, 'Recovery' AS activity_type, 'A true rest day - light walking only, plus a few minutes reflecting on how your body feels after the week.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 'Week 1: Lower Body Flexibility' AS title, 'Flexibility' AS activity_type, 'Hamstring, quad, and calf stretches held for extended duration to improve lower-body range of motion.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 'Week 1: Upper Body & Shoulder Flow' AS title, 'Flexibility' AS activity_type, 'Chest, shoulder, and thoracic spine stretches to counter rounded-shoulder posture.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 'Week 1: Hip & Spine Mobility' AS title, 'Flexibility' AS activity_type, 'Deep hip openers and spinal rotations to improve everyday movement quality.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 'Week 1: Full-Body Stretch Flow' AS title, 'Flexibility' AS activity_type, 'A continuous, slow-paced stretch sequence covering every major muscle group.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 'Week 1: Hamstring & Posterior Chain' AS title, 'Flexibility' AS activity_type, 'Targeted posterior chain stretches to address tight hamstrings and lower back.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 'Week 1: Deep Stretch & Breathwork' AS title, 'Flexibility' AS activity_type, 'Long-held passive stretches paired with diaphragmatic breathing for a parasympathetic reset.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 7 AS day_number, 'Week 1: Rest & Reflect' AS title, 'Recovery' AS activity_type, 'A light rest day - gentle movement only, plus reflection on flexibility gains so far.' AS description, 10 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 'Week 2: Lower Body Flexibility' AS title, 'Flexibility' AS activity_type, 'Hamstring, quad, and calf stretches held for extended duration to improve lower-body range of motion.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 'Week 2: Upper Body & Shoulder Flow' AS title, 'Flexibility' AS activity_type, 'Chest, shoulder, and thoracic spine stretches to counter rounded-shoulder posture.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 'Week 2: Hip & Spine Mobility' AS title, 'Flexibility' AS activity_type, 'Deep hip openers and spinal rotations to improve everyday movement quality.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 'Week 2: Full-Body Stretch Flow' AS title, 'Flexibility' AS activity_type, 'A continuous, slow-paced stretch sequence covering every major muscle group.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 'Week 2: Hamstring & Posterior Chain' AS title, 'Flexibility' AS activity_type, 'Targeted posterior chain stretches to address tight hamstrings and lower back.' AS description, 20 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 'Week 2: Deep Stretch & Breathwork' AS title, 'Flexibility' AS activity_type, 'Long-held passive stretches paired with diaphragmatic breathing for a parasympathetic reset.' AS description, 25 AS duration_mins
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 14 AS day_number, 'Week 2: Rest & Reflect' AS title, 'Recovery' AS activity_type, 'A light rest day - gentle movement only, plus reflection on flexibility gains so far.' AS description, 10 AS duration_mins
) v ON v.ptitle = p.title
WHERE p.owner_user_id IS NULL
  AND NOT EXISTS (SELECT 1 FROM plan_contents c WHERE c.plan_id = p.id);

INSERT INTO plan_exercises (plan_content_id, exercise_order, exercise_name, sets, reps, duration_seconds, rest_seconds, notes)
SELECT pc.id, v.exercise_order, v.exercise_name, v.sets, v.reps, v.duration_seconds, v.rest_seconds, v.notes
FROM plans p
JOIN plan_contents pc ON pc.plan_id = p.id
JOIN (
SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 1 AS exercise_order, 'Barbell Back Squat' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, 'Controlled tempo, focus on depth' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 2 AS exercise_order, 'Flat Barbell Bench Press' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 3 AS exercise_order, 'Bent-Over Barbell Row' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 4 AS exercise_order, 'Plank Hold' AS exercise_name, 3 AS sets, NULL AS reps, 30 AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 1 AS exercise_order, 'World''s Greatest Stretch' AS exercise_name, 2 AS sets, '8' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 2 AS exercise_order, 'Band/PVC Shoulder Pass-Throughs' AS exercise_name, 2 AS sets, '12' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 3 AS exercise_order, 'Ankle Rocks' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 20 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 4 AS exercise_order, 'Pallof Press' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, 'Each side, anti-rotation core' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 1 AS exercise_order, 'Conventional Deadlift' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, 'Reset each rep' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 2 AS exercise_order, 'Standing Overhead Press' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 3 AS exercise_order, 'Assisted Pull-Up or Inverted Row' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 4 AS exercise_order, 'Dead Bug' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 1 AS exercise_order, 'Brisk Walk' AS exercise_name, 1 AS sets, NULL AS reps, 1800 AS duration_seconds, NULL AS rest_seconds, 'Easy, conversational pace' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 1 AS exercise_order, 'Front Squat' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 2 AS exercise_order, 'Incline Dumbbell Press' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 3 AS exercise_order, 'Single-Arm Dumbbell Row' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 75 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 4 AS exercise_order, 'Hanging Knee Raise' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 1 AS exercise_order, 'Kettlebell Swings' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 2 AS exercise_order, 'Goblet Squats' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 3 AS exercise_order, 'Push-Up to Renegade Row' AS exercise_name, 4 AS sets, '10' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 4 AS exercise_order, 'Mountain Climbers' AS exercise_name, 4 AS sets, NULL AS reps, 30 AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 7 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Prioritize sleep, hydration, and protein intake' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 1 AS exercise_order, 'Barbell Back Squat' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, 'Controlled tempo, focus on depth' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 2 AS exercise_order, 'Flat Barbell Bench Press' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 3 AS exercise_order, 'Bent-Over Barbell Row' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 4 AS exercise_order, 'Plank Hold' AS exercise_name, 3 AS sets, NULL AS reps, 30 AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 1 AS exercise_order, 'World''s Greatest Stretch' AS exercise_name, 2 AS sets, '8' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 2 AS exercise_order, 'Band/PVC Shoulder Pass-Throughs' AS exercise_name, 2 AS sets, '12' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 3 AS exercise_order, 'Ankle Rocks' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 20 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 4 AS exercise_order, 'Pallof Press' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, 'Each side, anti-rotation core' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 1 AS exercise_order, 'Conventional Deadlift' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, 'Reset each rep' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 2 AS exercise_order, 'Standing Overhead Press' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 3 AS exercise_order, 'Assisted Pull-Up or Inverted Row' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 4 AS exercise_order, 'Dead Bug' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 1 AS exercise_order, 'Brisk Walk' AS exercise_name, 1 AS sets, NULL AS reps, 1800 AS duration_seconds, NULL AS rest_seconds, 'Easy, conversational pace' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 1 AS exercise_order, 'Front Squat' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 2 AS exercise_order, 'Incline Dumbbell Press' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 3 AS exercise_order, 'Single-Arm Dumbbell Row' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 75 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 4 AS exercise_order, 'Hanging Knee Raise' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 1 AS exercise_order, 'Kettlebell Swings' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 2 AS exercise_order, 'Goblet Squats' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 3 AS exercise_order, 'Push-Up to Renegade Row' AS exercise_name, 4 AS sets, '10' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 4 AS exercise_order, 'Mountain Climbers' AS exercise_name, 4 AS sets, NULL AS reps, 30 AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 14 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Prioritize sleep, hydration, and protein intake' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 1 AS exercise_order, 'Barbell Back Squat' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, 'Controlled tempo, focus on depth' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 2 AS exercise_order, 'Flat Barbell Bench Press' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 3 AS exercise_order, 'Bent-Over Barbell Row' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 4 AS exercise_order, 'Plank Hold' AS exercise_name, 3 AS sets, NULL AS reps, 30 AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 1 AS exercise_order, 'World''s Greatest Stretch' AS exercise_name, 2 AS sets, '8' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 2 AS exercise_order, 'Band/PVC Shoulder Pass-Throughs' AS exercise_name, 2 AS sets, '12' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 3 AS exercise_order, 'Ankle Rocks' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 20 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 4 AS exercise_order, 'Pallof Press' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, 'Each side, anti-rotation core' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 1 AS exercise_order, 'Conventional Deadlift' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, 'Reset each rep' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 2 AS exercise_order, 'Standing Overhead Press' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 3 AS exercise_order, 'Assisted Pull-Up or Inverted Row' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 4 AS exercise_order, 'Dead Bug' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 18 AS day_number, 1 AS exercise_order, 'Brisk Walk' AS exercise_name, 1 AS sets, NULL AS reps, 1800 AS duration_seconds, NULL AS rest_seconds, 'Easy, conversational pace' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 19 AS day_number, 1 AS exercise_order, 'Front Squat' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 19 AS day_number, 2 AS exercise_order, 'Incline Dumbbell Press' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 19 AS day_number, 3 AS exercise_order, 'Single-Arm Dumbbell Row' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 75 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 19 AS day_number, 4 AS exercise_order, 'Hanging Knee Raise' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 20 AS day_number, 1 AS exercise_order, 'Kettlebell Swings' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 20 AS day_number, 2 AS exercise_order, 'Goblet Squats' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 20 AS day_number, 3 AS exercise_order, 'Push-Up to Renegade Row' AS exercise_name, 4 AS sets, '10' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 20 AS day_number, 4 AS exercise_order, 'Mountain Climbers' AS exercise_name, 4 AS sets, NULL AS reps, 30 AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 21 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Prioritize sleep, hydration, and protein intake' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 1 AS exercise_order, 'Barbell Back Squat' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, 'Controlled tempo, focus on depth' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 2 AS exercise_order, 'Flat Barbell Bench Press' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 3 AS exercise_order, 'Bent-Over Barbell Row' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 4 AS exercise_order, 'Plank Hold' AS exercise_name, 3 AS sets, NULL AS reps, 30 AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 1 AS exercise_order, 'World''s Greatest Stretch' AS exercise_name, 2 AS sets, '8' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 2 AS exercise_order, 'Band/PVC Shoulder Pass-Throughs' AS exercise_name, 2 AS sets, '12' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 3 AS exercise_order, 'Ankle Rocks' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 20 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 4 AS exercise_order, 'Pallof Press' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, 'Each side, anti-rotation core' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 1 AS exercise_order, 'Conventional Deadlift' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, 'Reset each rep' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 2 AS exercise_order, 'Standing Overhead Press' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 3 AS exercise_order, 'Assisted Pull-Up or Inverted Row' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 4 AS exercise_order, 'Dead Bug' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 25 AS day_number, 1 AS exercise_order, 'Brisk Walk' AS exercise_name, 1 AS sets, NULL AS reps, 1800 AS duration_seconds, NULL AS rest_seconds, 'Easy, conversational pace' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 26 AS day_number, 1 AS exercise_order, 'Front Squat' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 26 AS day_number, 2 AS exercise_order, 'Incline Dumbbell Press' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 26 AS day_number, 3 AS exercise_order, 'Single-Arm Dumbbell Row' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 75 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 26 AS day_number, 4 AS exercise_order, 'Hanging Knee Raise' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 27 AS day_number, 1 AS exercise_order, 'Kettlebell Swings' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 27 AS day_number, 2 AS exercise_order, 'Goblet Squats' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 27 AS day_number, 3 AS exercise_order, 'Push-Up to Renegade Row' AS exercise_name, 4 AS sets, '10' AS reps, NULL AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 27 AS day_number, 4 AS exercise_order, 'Mountain Climbers' AS exercise_name, 4 AS sets, NULL AS reps, 30 AS duration_seconds, 30 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Foundations of Strength' COLLATE utf8mb4_unicode_ci AS ptitle, 28 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Prioritize sleep, hydration, and protein intake' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 1 AS exercise_order, 'Barbell Bench Press' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 2 AS exercise_order, 'Standing Barbell Overhead Press' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 3 AS exercise_order, 'Weighted Dips' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 4 AS exercise_order, 'Cable Lateral Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 5 AS exercise_order, 'Triceps Rope Pushdown' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 1 AS exercise_order, 'Weighted Pull-Ups' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 2 AS exercise_order, 'Barbell Bent-Over Row' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 3 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 4 AS exercise_order, 'Seated Cable Row' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 5 AS exercise_order, 'Barbell Bicep Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 1 AS exercise_order, 'Back Squat' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 150 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 2 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 3 AS exercise_order, 'Walking Lunges' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 4 AS exercise_order, 'Leg Press' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 75 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 5 AS exercise_order, 'Standing Calf Raise' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 1 AS exercise_order, 'Foam Rolling - Full Body' AS exercise_name, 1 AS sets, NULL AS reps, 600 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 2 AS exercise_order, 'Hip 90/90 Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 3 AS exercise_order, 'Thoracic Spine Rotations' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 20 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 4 AS exercise_order, 'Light Cycling or Walking' AS exercise_name, 1 AS sets, NULL AS reps, 900 AS duration_seconds, NULL AS rest_seconds, 'Easy effort' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 1 AS exercise_order, 'Incline DB Press + Chest-Supported Row (superset)' AS exercise_name, 4 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 2 AS exercise_order, 'DB Shoulder Press + Face Pull (superset)' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 3 AS exercise_order, 'Cable Fly + Lat Pulldown (superset)' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 1 AS exercise_order, 'Bulgarian Split Squat' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 2 AS exercise_order, 'Lying Leg Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 3 AS exercise_order, 'Hanging Leg Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 4 AS exercise_order, 'Weighted Plank' AS exercise_name, 3 AS sets, NULL AS reps, 45 AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 7 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Growth happens here - eat, sleep, recover' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 1 AS exercise_order, 'Barbell Bench Press' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 2 AS exercise_order, 'Standing Barbell Overhead Press' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 3 AS exercise_order, 'Weighted Dips' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 4 AS exercise_order, 'Cable Lateral Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 5 AS exercise_order, 'Triceps Rope Pushdown' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 1 AS exercise_order, 'Weighted Pull-Ups' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 2 AS exercise_order, 'Barbell Bent-Over Row' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 3 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 4 AS exercise_order, 'Seated Cable Row' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 5 AS exercise_order, 'Barbell Bicep Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 1 AS exercise_order, 'Back Squat' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 150 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 2 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 3 AS exercise_order, 'Walking Lunges' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 4 AS exercise_order, 'Leg Press' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 75 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 5 AS exercise_order, 'Standing Calf Raise' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 1 AS exercise_order, 'Foam Rolling - Full Body' AS exercise_name, 1 AS sets, NULL AS reps, 600 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 2 AS exercise_order, 'Hip 90/90 Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 3 AS exercise_order, 'Thoracic Spine Rotations' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 20 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 4 AS exercise_order, 'Light Cycling or Walking' AS exercise_name, 1 AS sets, NULL AS reps, 900 AS duration_seconds, NULL AS rest_seconds, 'Easy effort' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 1 AS exercise_order, 'Incline DB Press + Chest-Supported Row (superset)' AS exercise_name, 4 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 2 AS exercise_order, 'DB Shoulder Press + Face Pull (superset)' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 3 AS exercise_order, 'Cable Fly + Lat Pulldown (superset)' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 1 AS exercise_order, 'Bulgarian Split Squat' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 2 AS exercise_order, 'Lying Leg Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 3 AS exercise_order, 'Hanging Leg Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 4 AS exercise_order, 'Weighted Plank' AS exercise_name, 3 AS sets, NULL AS reps, 45 AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 14 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Growth happens here - eat, sleep, recover' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 1 AS exercise_order, 'Barbell Bench Press' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 2 AS exercise_order, 'Standing Barbell Overhead Press' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 3 AS exercise_order, 'Weighted Dips' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 4 AS exercise_order, 'Cable Lateral Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 5 AS exercise_order, 'Triceps Rope Pushdown' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 1 AS exercise_order, 'Weighted Pull-Ups' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 2 AS exercise_order, 'Barbell Bent-Over Row' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 3 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 4 AS exercise_order, 'Seated Cable Row' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 5 AS exercise_order, 'Barbell Bicep Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 1 AS exercise_order, 'Back Squat' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 150 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 2 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 3 AS exercise_order, 'Walking Lunges' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 4 AS exercise_order, 'Leg Press' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 75 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 5 AS exercise_order, 'Standing Calf Raise' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 18 AS day_number, 1 AS exercise_order, 'Foam Rolling - Full Body' AS exercise_name, 1 AS sets, NULL AS reps, 600 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 18 AS day_number, 2 AS exercise_order, 'Hip 90/90 Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 18 AS day_number, 3 AS exercise_order, 'Thoracic Spine Rotations' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 20 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 18 AS day_number, 4 AS exercise_order, 'Light Cycling or Walking' AS exercise_name, 1 AS sets, NULL AS reps, 900 AS duration_seconds, NULL AS rest_seconds, 'Easy effort' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 19 AS day_number, 1 AS exercise_order, 'Incline DB Press + Chest-Supported Row (superset)' AS exercise_name, 4 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 19 AS day_number, 2 AS exercise_order, 'DB Shoulder Press + Face Pull (superset)' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 19 AS day_number, 3 AS exercise_order, 'Cable Fly + Lat Pulldown (superset)' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 20 AS day_number, 1 AS exercise_order, 'Bulgarian Split Squat' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 20 AS day_number, 2 AS exercise_order, 'Lying Leg Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 20 AS day_number, 3 AS exercise_order, 'Hanging Leg Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 20 AS day_number, 4 AS exercise_order, 'Weighted Plank' AS exercise_name, 3 AS sets, NULL AS reps, 45 AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 21 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Growth happens here - eat, sleep, recover' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 1 AS exercise_order, 'Barbell Bench Press' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 2 AS exercise_order, 'Standing Barbell Overhead Press' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 3 AS exercise_order, 'Weighted Dips' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 4 AS exercise_order, 'Cable Lateral Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 5 AS exercise_order, 'Triceps Rope Pushdown' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 1 AS exercise_order, 'Weighted Pull-Ups' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 2 AS exercise_order, 'Barbell Bent-Over Row' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 3 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 4 AS exercise_order, 'Seated Cable Row' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 5 AS exercise_order, 'Barbell Bicep Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 1 AS exercise_order, 'Back Squat' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 150 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 2 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 3 AS exercise_order, 'Walking Lunges' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 4 AS exercise_order, 'Leg Press' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 75 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 5 AS exercise_order, 'Standing Calf Raise' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 25 AS day_number, 1 AS exercise_order, 'Foam Rolling - Full Body' AS exercise_name, 1 AS sets, NULL AS reps, 600 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 25 AS day_number, 2 AS exercise_order, 'Hip 90/90 Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 25 AS day_number, 3 AS exercise_order, 'Thoracic Spine Rotations' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 20 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 25 AS day_number, 4 AS exercise_order, 'Light Cycling or Walking' AS exercise_name, 1 AS sets, NULL AS reps, 900 AS duration_seconds, NULL AS rest_seconds, 'Easy effort' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 26 AS day_number, 1 AS exercise_order, 'Incline DB Press + Chest-Supported Row (superset)' AS exercise_name, 4 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 26 AS day_number, 2 AS exercise_order, 'DB Shoulder Press + Face Pull (superset)' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 26 AS day_number, 3 AS exercise_order, 'Cable Fly + Lat Pulldown (superset)' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 27 AS day_number, 1 AS exercise_order, 'Bulgarian Split Squat' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 27 AS day_number, 2 AS exercise_order, 'Lying Leg Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 27 AS day_number, 3 AS exercise_order, 'Hanging Leg Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 27 AS day_number, 4 AS exercise_order, 'Weighted Plank' AS exercise_name, 3 AS sets, NULL AS reps, 45 AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 28 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Growth happens here - eat, sleep, recover' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 29 AS day_number, 1 AS exercise_order, 'Barbell Bench Press' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 29 AS day_number, 2 AS exercise_order, 'Standing Barbell Overhead Press' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 29 AS day_number, 3 AS exercise_order, 'Weighted Dips' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 29 AS day_number, 4 AS exercise_order, 'Cable Lateral Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 29 AS day_number, 5 AS exercise_order, 'Triceps Rope Pushdown' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 30 AS day_number, 1 AS exercise_order, 'Weighted Pull-Ups' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 30 AS day_number, 2 AS exercise_order, 'Barbell Bent-Over Row' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 30 AS day_number, 3 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 30 AS day_number, 4 AS exercise_order, 'Seated Cable Row' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 30 AS day_number, 5 AS exercise_order, 'Barbell Bicep Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 31 AS day_number, 1 AS exercise_order, 'Back Squat' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 150 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 31 AS day_number, 2 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 31 AS day_number, 3 AS exercise_order, 'Walking Lunges' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 31 AS day_number, 4 AS exercise_order, 'Leg Press' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 75 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 31 AS day_number, 5 AS exercise_order, 'Standing Calf Raise' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 32 AS day_number, 1 AS exercise_order, 'Foam Rolling - Full Body' AS exercise_name, 1 AS sets, NULL AS reps, 600 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 32 AS day_number, 2 AS exercise_order, 'Hip 90/90 Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 32 AS day_number, 3 AS exercise_order, 'Thoracic Spine Rotations' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 20 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 32 AS day_number, 4 AS exercise_order, 'Light Cycling or Walking' AS exercise_name, 1 AS sets, NULL AS reps, 900 AS duration_seconds, NULL AS rest_seconds, 'Easy effort' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 33 AS day_number, 1 AS exercise_order, 'Incline DB Press + Chest-Supported Row (superset)' AS exercise_name, 4 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 33 AS day_number, 2 AS exercise_order, 'DB Shoulder Press + Face Pull (superset)' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 33 AS day_number, 3 AS exercise_order, 'Cable Fly + Lat Pulldown (superset)' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 34 AS day_number, 1 AS exercise_order, 'Bulgarian Split Squat' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 34 AS day_number, 2 AS exercise_order, 'Lying Leg Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 34 AS day_number, 3 AS exercise_order, 'Hanging Leg Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 34 AS day_number, 4 AS exercise_order, 'Weighted Plank' AS exercise_name, 3 AS sets, NULL AS reps, 45 AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 35 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Growth happens here - eat, sleep, recover' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 36 AS day_number, 1 AS exercise_order, 'Barbell Bench Press' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 36 AS day_number, 2 AS exercise_order, 'Standing Barbell Overhead Press' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 36 AS day_number, 3 AS exercise_order, 'Weighted Dips' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 36 AS day_number, 4 AS exercise_order, 'Cable Lateral Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 36 AS day_number, 5 AS exercise_order, 'Triceps Rope Pushdown' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 37 AS day_number, 1 AS exercise_order, 'Weighted Pull-Ups' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 37 AS day_number, 2 AS exercise_order, 'Barbell Bent-Over Row' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 37 AS day_number, 3 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 37 AS day_number, 4 AS exercise_order, 'Seated Cable Row' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 37 AS day_number, 5 AS exercise_order, 'Barbell Bicep Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 38 AS day_number, 1 AS exercise_order, 'Back Squat' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 150 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 38 AS day_number, 2 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 38 AS day_number, 3 AS exercise_order, 'Walking Lunges' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 38 AS day_number, 4 AS exercise_order, 'Leg Press' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 75 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 38 AS day_number, 5 AS exercise_order, 'Standing Calf Raise' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 39 AS day_number, 1 AS exercise_order, 'Foam Rolling - Full Body' AS exercise_name, 1 AS sets, NULL AS reps, 600 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 39 AS day_number, 2 AS exercise_order, 'Hip 90/90 Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 39 AS day_number, 3 AS exercise_order, 'Thoracic Spine Rotations' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 20 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 39 AS day_number, 4 AS exercise_order, 'Light Cycling or Walking' AS exercise_name, 1 AS sets, NULL AS reps, 900 AS duration_seconds, NULL AS rest_seconds, 'Easy effort' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 40 AS day_number, 1 AS exercise_order, 'Incline DB Press + Chest-Supported Row (superset)' AS exercise_name, 4 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 40 AS day_number, 2 AS exercise_order, 'DB Shoulder Press + Face Pull (superset)' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 40 AS day_number, 3 AS exercise_order, 'Cable Fly + Lat Pulldown (superset)' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 41 AS day_number, 1 AS exercise_order, 'Bulgarian Split Squat' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 41 AS day_number, 2 AS exercise_order, 'Lying Leg Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 41 AS day_number, 3 AS exercise_order, 'Hanging Leg Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 41 AS day_number, 4 AS exercise_order, 'Weighted Plank' AS exercise_name, 3 AS sets, NULL AS reps, 45 AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 42 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Growth happens here - eat, sleep, recover' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 43 AS day_number, 1 AS exercise_order, 'Barbell Bench Press' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 43 AS day_number, 2 AS exercise_order, 'Standing Barbell Overhead Press' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 43 AS day_number, 3 AS exercise_order, 'Weighted Dips' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 43 AS day_number, 4 AS exercise_order, 'Cable Lateral Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 43 AS day_number, 5 AS exercise_order, 'Triceps Rope Pushdown' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 44 AS day_number, 1 AS exercise_order, 'Weighted Pull-Ups' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 44 AS day_number, 2 AS exercise_order, 'Barbell Bent-Over Row' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 44 AS day_number, 3 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 44 AS day_number, 4 AS exercise_order, 'Seated Cable Row' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 44 AS day_number, 5 AS exercise_order, 'Barbell Bicep Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 45 AS day_number, 1 AS exercise_order, 'Back Squat' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 150 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 45 AS day_number, 2 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 45 AS day_number, 3 AS exercise_order, 'Walking Lunges' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 45 AS day_number, 4 AS exercise_order, 'Leg Press' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 75 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 45 AS day_number, 5 AS exercise_order, 'Standing Calf Raise' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 46 AS day_number, 1 AS exercise_order, 'Foam Rolling - Full Body' AS exercise_name, 1 AS sets, NULL AS reps, 600 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 46 AS day_number, 2 AS exercise_order, 'Hip 90/90 Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 46 AS day_number, 3 AS exercise_order, 'Thoracic Spine Rotations' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 20 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 46 AS day_number, 4 AS exercise_order, 'Light Cycling or Walking' AS exercise_name, 1 AS sets, NULL AS reps, 900 AS duration_seconds, NULL AS rest_seconds, 'Easy effort' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 47 AS day_number, 1 AS exercise_order, 'Incline DB Press + Chest-Supported Row (superset)' AS exercise_name, 4 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 47 AS day_number, 2 AS exercise_order, 'DB Shoulder Press + Face Pull (superset)' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 47 AS day_number, 3 AS exercise_order, 'Cable Fly + Lat Pulldown (superset)' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 48 AS day_number, 1 AS exercise_order, 'Bulgarian Split Squat' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 48 AS day_number, 2 AS exercise_order, 'Lying Leg Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 48 AS day_number, 3 AS exercise_order, 'Hanging Leg Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 48 AS day_number, 4 AS exercise_order, 'Weighted Plank' AS exercise_name, 3 AS sets, NULL AS reps, 45 AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 49 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Growth happens here - eat, sleep, recover' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 50 AS day_number, 1 AS exercise_order, 'Barbell Bench Press' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 50 AS day_number, 2 AS exercise_order, 'Standing Barbell Overhead Press' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 50 AS day_number, 3 AS exercise_order, 'Weighted Dips' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 50 AS day_number, 4 AS exercise_order, 'Cable Lateral Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 50 AS day_number, 5 AS exercise_order, 'Triceps Rope Pushdown' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 51 AS day_number, 1 AS exercise_order, 'Weighted Pull-Ups' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 120 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 51 AS day_number, 2 AS exercise_order, 'Barbell Bent-Over Row' AS exercise_name, 4 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 51 AS day_number, 3 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '8' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 51 AS day_number, 4 AS exercise_order, 'Seated Cable Row' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 51 AS day_number, 5 AS exercise_order, 'Barbell Bicep Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 52 AS day_number, 1 AS exercise_order, 'Back Squat' AS exercise_name, 4 AS sets, '6' AS reps, NULL AS duration_seconds, 150 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 52 AS day_number, 2 AS exercise_order, 'Romanian Deadlift' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 90 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 52 AS day_number, 3 AS exercise_order, 'Walking Lunges' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 52 AS day_number, 4 AS exercise_order, 'Leg Press' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 75 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 52 AS day_number, 5 AS exercise_order, 'Standing Calf Raise' AS exercise_name, 4 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 53 AS day_number, 1 AS exercise_order, 'Foam Rolling - Full Body' AS exercise_name, 1 AS sets, NULL AS reps, 600 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 53 AS day_number, 2 AS exercise_order, 'Hip 90/90 Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 53 AS day_number, 3 AS exercise_order, 'Thoracic Spine Rotations' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 20 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 53 AS day_number, 4 AS exercise_order, 'Light Cycling or Walking' AS exercise_name, 1 AS sets, NULL AS reps, 900 AS duration_seconds, NULL AS rest_seconds, 'Easy effort' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 54 AS day_number, 1 AS exercise_order, 'Incline DB Press + Chest-Supported Row (superset)' AS exercise_name, 4 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 54 AS day_number, 2 AS exercise_order, 'DB Shoulder Press + Face Pull (superset)' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 54 AS day_number, 3 AS exercise_order, 'Cable Fly + Lat Pulldown (superset)' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 55 AS day_number, 1 AS exercise_order, 'Bulgarian Split Squat' AS exercise_name, 3 AS sets, '10' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, 'Each leg' AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 55 AS day_number, 2 AS exercise_order, 'Lying Leg Curl' AS exercise_name, 3 AS sets, '12' AS reps, NULL AS duration_seconds, 60 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 55 AS day_number, 3 AS exercise_order, 'Hanging Leg Raise' AS exercise_name, 3 AS sets, '15' AS reps, NULL AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 55 AS day_number, 4 AS exercise_order, 'Weighted Plank' AS exercise_name, 3 AS sets, NULL AS reps, 45 AS duration_seconds, 45 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Iron Forge Protocol' COLLATE utf8mb4_unicode_ci AS ptitle, 56 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Growth happens here - eat, sleep, recover' AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 1 AS exercise_order, 'Bodyweight Squats' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, '4 rounds total circuit' AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 2 AS exercise_order, 'Push-Ups' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 3 AS exercise_order, 'Mountain Climbers' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 4 AS exercise_order, 'Jumping Jacks' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 1 AS exercise_order, 'Jog / Bike / Row - Moderate Pace' AS exercise_name, 1 AS sets, NULL AS reps, 1800 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 1 AS exercise_order, 'Jump Squats' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, '4 rounds total circuit' AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 2 AS exercise_order, 'Walking Lunges' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 3 AS exercise_order, 'Glute Bridges' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 1 AS exercise_order, 'Easy-Paced Walk' AS exercise_name, 1 AS sets, NULL AS reps, 1200 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 1 AS exercise_order, 'Push-Ups' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, '4 rounds total circuit' AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 2 AS exercise_order, 'Plank Shoulder Taps' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 3 AS exercise_order, 'Resistance Band Rows' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 1 AS exercise_order, 'Sprint Intervals' AS exercise_name, 8 AS sets, NULL AS reps, 20 AS duration_seconds, 90 AS rest_seconds, '20s hard sprint, 90s walk recovery' AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 7 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Let the nervous system recover' AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 1 AS exercise_order, 'Bodyweight Squats' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, '4 rounds total circuit' AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 2 AS exercise_order, 'Push-Ups' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 3 AS exercise_order, 'Mountain Climbers' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 4 AS exercise_order, 'Jumping Jacks' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 1 AS exercise_order, 'Jog / Bike / Row - Moderate Pace' AS exercise_name, 1 AS sets, NULL AS reps, 1800 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 1 AS exercise_order, 'Jump Squats' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, '4 rounds total circuit' AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 2 AS exercise_order, 'Walking Lunges' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 3 AS exercise_order, 'Glute Bridges' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 1 AS exercise_order, 'Easy-Paced Walk' AS exercise_name, 1 AS sets, NULL AS reps, 1200 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 1 AS exercise_order, 'Push-Ups' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, '4 rounds total circuit' AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 2 AS exercise_order, 'Plank Shoulder Taps' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 3 AS exercise_order, 'Resistance Band Rows' AS exercise_name, NULL AS sets, NULL AS reps, 40 AS duration_seconds, 20 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 1 AS exercise_order, 'Sprint Intervals' AS exercise_name, 8 AS sets, NULL AS reps, 20 AS duration_seconds, 90 AS rest_seconds, '20s hard sprint, 90s walk recovery' AS notes
UNION ALL SELECT 'Fat Loss Sprint' COLLATE utf8mb4_unicode_ci AS ptitle, 14 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Let the nervous system recover' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 1 AS exercise_order, 'Easy Run / Bike / Row' AS exercise_name, 1 AS sets, NULL AS reps, 1800 AS duration_seconds, NULL AS rest_seconds, 'Zone 2, conversational pace' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 1 AS exercise_order, 'Tempo Intervals' AS exercise_name, 5 AS sets, NULL AS reps, 240 AS duration_seconds, 120 AS rest_seconds, '4 min comfortably-hard, 2 min easy' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 1 AS exercise_order, 'Bike or Row Cross-Train' AS exercise_name, 1 AS sets, NULL AS reps, 2100 AS duration_seconds, NULL AS rest_seconds, 'Moderate pace, low impact' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 1 AS exercise_order, 'Hip Flexor Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 2 AS exercise_order, 'Hamstring Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 3 AS exercise_order, 'Foam Roll - Calves & IT Band' AS exercise_name, 1 AS sets, NULL AS reps, 300 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 1 AS exercise_order, 'Long Steady Run / Bike' AS exercise_name, 1 AS sets, NULL AS reps, 2400 AS duration_seconds, NULL AS rest_seconds, 'Steady aerobic pace' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 1 AS exercise_order, 'Hill Sprints or Resisted Intervals' AS exercise_name, 6 AS sets, NULL AS reps, 60 AS duration_seconds, 90 AS rest_seconds, '60s hard, 90s recovery' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 7 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Let the cardiovascular system adapt' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 1 AS exercise_order, 'Easy Run / Bike / Row' AS exercise_name, 1 AS sets, NULL AS reps, 1800 AS duration_seconds, NULL AS rest_seconds, 'Zone 2, conversational pace' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 1 AS exercise_order, 'Tempo Intervals' AS exercise_name, 5 AS sets, NULL AS reps, 240 AS duration_seconds, 120 AS rest_seconds, '4 min comfortably-hard, 2 min easy' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 1 AS exercise_order, 'Bike or Row Cross-Train' AS exercise_name, 1 AS sets, NULL AS reps, 2100 AS duration_seconds, NULL AS rest_seconds, 'Moderate pace, low impact' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 1 AS exercise_order, 'Hip Flexor Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 2 AS exercise_order, 'Hamstring Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 3 AS exercise_order, 'Foam Roll - Calves & IT Band' AS exercise_name, 1 AS sets, NULL AS reps, 300 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 1 AS exercise_order, 'Long Steady Run / Bike' AS exercise_name, 1 AS sets, NULL AS reps, 2400 AS duration_seconds, NULL AS rest_seconds, 'Steady aerobic pace' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 1 AS exercise_order, 'Hill Sprints or Resisted Intervals' AS exercise_name, 6 AS sets, NULL AS reps, 60 AS duration_seconds, 90 AS rest_seconds, '60s hard, 90s recovery' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 14 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Let the cardiovascular system adapt' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 15 AS day_number, 1 AS exercise_order, 'Easy Run / Bike / Row' AS exercise_name, 1 AS sets, NULL AS reps, 1800 AS duration_seconds, NULL AS rest_seconds, 'Zone 2, conversational pace' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 16 AS day_number, 1 AS exercise_order, 'Tempo Intervals' AS exercise_name, 5 AS sets, NULL AS reps, 240 AS duration_seconds, 120 AS rest_seconds, '4 min comfortably-hard, 2 min easy' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 17 AS day_number, 1 AS exercise_order, 'Bike or Row Cross-Train' AS exercise_name, 1 AS sets, NULL AS reps, 2100 AS duration_seconds, NULL AS rest_seconds, 'Moderate pace, low impact' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 18 AS day_number, 1 AS exercise_order, 'Hip Flexor Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 18 AS day_number, 2 AS exercise_order, 'Hamstring Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 18 AS day_number, 3 AS exercise_order, 'Foam Roll - Calves & IT Band' AS exercise_name, 1 AS sets, NULL AS reps, 300 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 19 AS day_number, 1 AS exercise_order, 'Long Steady Run / Bike' AS exercise_name, 1 AS sets, NULL AS reps, 2400 AS duration_seconds, NULL AS rest_seconds, 'Steady aerobic pace' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 20 AS day_number, 1 AS exercise_order, 'Hill Sprints or Resisted Intervals' AS exercise_name, 6 AS sets, NULL AS reps, 60 AS duration_seconds, 90 AS rest_seconds, '60s hard, 90s recovery' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 21 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Let the cardiovascular system adapt' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 22 AS day_number, 1 AS exercise_order, 'Easy Run / Bike / Row' AS exercise_name, 1 AS sets, NULL AS reps, 1800 AS duration_seconds, NULL AS rest_seconds, 'Zone 2, conversational pace' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 23 AS day_number, 1 AS exercise_order, 'Tempo Intervals' AS exercise_name, 5 AS sets, NULL AS reps, 240 AS duration_seconds, 120 AS rest_seconds, '4 min comfortably-hard, 2 min easy' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 24 AS day_number, 1 AS exercise_order, 'Bike or Row Cross-Train' AS exercise_name, 1 AS sets, NULL AS reps, 2100 AS duration_seconds, NULL AS rest_seconds, 'Moderate pace, low impact' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 25 AS day_number, 1 AS exercise_order, 'Hip Flexor Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 25 AS day_number, 2 AS exercise_order, 'Hamstring Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 25 AS day_number, 3 AS exercise_order, 'Foam Roll - Calves & IT Band' AS exercise_name, 1 AS sets, NULL AS reps, 300 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 26 AS day_number, 1 AS exercise_order, 'Long Steady Run / Bike' AS exercise_name, 1 AS sets, NULL AS reps, 2400 AS duration_seconds, NULL AS rest_seconds, 'Steady aerobic pace' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 27 AS day_number, 1 AS exercise_order, 'Hill Sprints or Resisted Intervals' AS exercise_name, 6 AS sets, NULL AS reps, 60 AS duration_seconds, 90 AS rest_seconds, '60s hard, 90s recovery' AS notes
UNION ALL SELECT 'Cardio Surge' COLLATE utf8mb4_unicode_ci AS ptitle, 28 AS day_number, 1 AS exercise_order, 'Full Rest Day' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Let the cardiovascular system adapt' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 1 AS exercise_order, 'Standing Hamstring Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 2 AS exercise_order, 'Quad Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 1 AS day_number, 3 AS exercise_order, 'Calf Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 1 AS exercise_order, 'Doorway Chest Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 2 AS exercise_order, 'Cross-Body Shoulder Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 30 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 2 AS day_number, 3 AS exercise_order, 'Thoracic Extension Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 30 AS duration_seconds, 15 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 1 AS exercise_order, 'Deep Lunge Hip Opener' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 2 AS exercise_order, 'Seated Spinal Twist' AS exercise_name, 2 AS sets, NULL AS reps, 30 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 3 AS day_number, 3 AS exercise_order, 'Cat-Cow Flow' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 15 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 4 AS day_number, 1 AS exercise_order, 'Full-Body Flow Sequence' AS exercise_name, 1 AS sets, NULL AS reps, 1500 AS duration_seconds, NULL AS rest_seconds, 'Continuous, slow-paced' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 1 AS exercise_order, 'Standing Forward Fold' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 2 AS exercise_order, 'Single-Leg Hamstring Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 5 AS day_number, 3 AS exercise_order, 'Child''s Pose (lower back)' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 1 AS exercise_order, 'Long-Held Passive Stretch Sequence' AS exercise_name, 1 AS sets, NULL AS reps, 900 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 6 AS day_number, 2 AS exercise_order, 'Diaphragmatic Breathing' AS exercise_name, 1 AS sets, NULL AS reps, 600 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 7 AS day_number, 1 AS exercise_order, 'Rest & Reflect' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Gentle movement only' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 1 AS exercise_order, 'Standing Hamstring Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 2 AS exercise_order, 'Quad Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 8 AS day_number, 3 AS exercise_order, 'Calf Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 1 AS exercise_order, 'Doorway Chest Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 2 AS exercise_order, 'Cross-Body Shoulder Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 30 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 9 AS day_number, 3 AS exercise_order, 'Thoracic Extension Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 30 AS duration_seconds, 15 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 1 AS exercise_order, 'Deep Lunge Hip Opener' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 2 AS exercise_order, 'Seated Spinal Twist' AS exercise_name, 2 AS sets, NULL AS reps, 30 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 10 AS day_number, 3 AS exercise_order, 'Cat-Cow Flow' AS exercise_name, 2 AS sets, '10' AS reps, NULL AS duration_seconds, 15 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 11 AS day_number, 1 AS exercise_order, 'Full-Body Flow Sequence' AS exercise_name, 1 AS sets, NULL AS reps, 1500 AS duration_seconds, NULL AS rest_seconds, 'Continuous, slow-paced' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 1 AS exercise_order, 'Standing Forward Fold' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 2 AS exercise_order, 'Single-Leg Hamstring Stretch' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, 'Each side' AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 12 AS day_number, 3 AS exercise_order, 'Child''s Pose (lower back)' AS exercise_name, 2 AS sets, NULL AS reps, 45 AS duration_seconds, 15 AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 1 AS exercise_order, 'Long-Held Passive Stretch Sequence' AS exercise_name, 1 AS sets, NULL AS reps, 900 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 13 AS day_number, 2 AS exercise_order, 'Diaphragmatic Breathing' AS exercise_name, 1 AS sets, NULL AS reps, 600 AS duration_seconds, NULL AS rest_seconds, NULL AS notes
UNION ALL SELECT 'Total Flexibility Flow' COLLATE utf8mb4_unicode_ci AS ptitle, 14 AS day_number, 1 AS exercise_order, 'Rest & Reflect' AS exercise_name, NULL AS sets, NULL AS reps, NULL AS duration_seconds, NULL AS rest_seconds, 'Gentle movement only' AS notes
) v ON v.ptitle = p.title AND v.day_number = pc.day_number
WHERE p.owner_user_id IS NULL
  AND NOT EXISTS (SELECT 1 FROM plan_exercises x WHERE x.plan_content_id = pc.id);

SET FOREIGN_KEY_CHECKS=1;
