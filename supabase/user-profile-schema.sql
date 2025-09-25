-- User Profile Setup - Complete Database Schema
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- User Profiles Table
-- =====================================================
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- User Goals Table
-- =====================================================
CREATE TABLE IF NOT EXISTS user_goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,

  -- Goal Information
  goal_type TEXT NOT NULL CHECK (goal_type IN ('lose_weight', 'maintain', 'build_muscle', 'energy')),
  target_weight DECIMAL(5,2), -- kg or lbs
  target_date DATE,
  current_weight DECIMAL(5,2) NOT NULL,
  height DECIMAL(5,2) NOT NULL, -- cm or inches
  age INTEGER NOT NULL CHECK (age > 0 AND age < 150),
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'other')),
  activity_level TEXT NOT NULL CHECK (activity_level IN ('sedentary', 'lightly_active', 'moderately_active', 'very_active')),

  -- Calculated values (stored for performance)
  bmr DECIMAL(7,2), -- Basal Metabolic Rate
  tdee DECIMAL(7,2), -- Total Daily Energy Expenditure

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Ensure only one active goal per user
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE(user_id, is_active) WHERE is_active = TRUE
);

-- =====================================================
-- User Preferences Table
-- =====================================================
CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,

  -- Dietary Preferences
  dietary_restrictions TEXT[] DEFAULT '{}',

  -- Daily Targets (calculated based on goals)
  calorie_target INTEGER NOT NULL DEFAULT 2000,
  protein_target DECIMAL(6,2) NOT NULL DEFAULT 150, -- grams
  carbs_target DECIMAL(6,2) NOT NULL DEFAULT 250, -- grams
  fat_target DECIMAL(6,2) NOT NULL DEFAULT 67, -- grams
  water_target DECIMAL(5,2) NOT NULL DEFAULT 2.5, -- liters

  -- App Preferences
  measurement_system TEXT NOT NULL DEFAULT 'metric' CHECK (measurement_system IN ('metric', 'imperial')),
  theme TEXT NOT NULL DEFAULT 'auto' CHECK (theme IN ('light', 'dark', 'auto')),
  language TEXT NOT NULL DEFAULT 'en',
  timezone TEXT NOT NULL DEFAULT 'UTC',

  -- Notification Preferences
  notifications_enabled BOOLEAN DEFAULT TRUE,
  meal_reminders BOOLEAN DEFAULT TRUE,
  water_reminders BOOLEAN DEFAULT TRUE,
  workout_reminders BOOLEAN DEFAULT FALSE,
  weekly_summary BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Constraint for dietary restrictions
  CONSTRAINT valid_dietary_restrictions
  CHECK (
    dietary_restrictions <@ ARRAY[
      'vegetarian',
      'vegan',
      'keto',
      'paleo',
      'gluten_free',
      'dairy_free',
      'nut_free',
      'halal',
      'kosher',
      'low_sodium',
      'low_carb',
      'high_protein'
    ]
  )
);

-- =====================================================
-- Goal History Table (for tracking changes over time)
-- =====================================================
CREATE TABLE IF NOT EXISTS user_goal_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  goal_id UUID REFERENCES user_goals(id) ON DELETE CASCADE NOT NULL,

  -- What changed
  field_name TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- Enable Row Level Security
-- =====================================================
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_goal_history ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- Row Level Security Policies
-- =====================================================

-- User Profiles Policies
CREATE POLICY "Users can view their own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

-- User Goals Policies
CREATE POLICY "Users can view their own goals"
  ON user_goals FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own goals"
  ON user_goals FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals"
  ON user_goals FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own goals"
  ON user_goals FOR DELETE
  USING (auth.uid() = user_id);

-- User Preferences Policies
CREATE POLICY "Users can view their own preferences"
  ON user_preferences FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own preferences"
  ON user_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own preferences"
  ON user_preferences FOR UPDATE
  USING (auth.uid() = user_id);

-- Goal History Policies
CREATE POLICY "Users can view their own goal history"
  ON user_goal_history FOR SELECT
  USING (auth.uid() = user_id);

-- =====================================================
-- Functions and Triggers
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_goals_updated_at
  BEFORE UPDATE ON user_goals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Create user profile
  INSERT INTO public.user_profiles (id, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', 'User'),
    NEW.raw_user_meta_data->>'avatar_url'
  );

  -- Create default preferences
  INSERT INTO public.user_preferences (user_id)
  VALUES (NEW.id);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to calculate BMR using Mifflin-St Jeor equation
CREATE OR REPLACE FUNCTION calculate_bmr(
  weight_kg DECIMAL,
  height_cm DECIMAL,
  age_years INTEGER,
  gender TEXT
)
RETURNS DECIMAL AS $$
BEGIN
  CASE gender
    WHEN 'male' THEN
      RETURN 10 * weight_kg + 6.25 * height_cm - 5 * age_years + 5;
    WHEN 'female' THEN
      RETURN 10 * weight_kg + 6.25 * height_cm - 5 * age_years - 161;
    ELSE
      -- Use average for other genders
      RETURN 10 * weight_kg + 6.25 * height_cm - 5 * age_years - 78;
  END CASE;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate TDEE
CREATE OR REPLACE FUNCTION calculate_tdee(
  bmr DECIMAL,
  activity_level TEXT
)
RETURNS DECIMAL AS $$
BEGIN
  CASE activity_level
    WHEN 'sedentary' THEN
      RETURN bmr * 1.2;
    WHEN 'lightly_active' THEN
      RETURN bmr * 1.375;
    WHEN 'moderately_active' THEN
      RETURN bmr * 1.55;
    WHEN 'very_active' THEN
      RETURN bmr * 1.725;
    ELSE
      RETURN bmr * 1.2;
  END CASE;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate daily targets based on goals
CREATE OR REPLACE FUNCTION calculate_daily_targets(
  user_goal_id UUID
)
RETURNS TABLE(
  calories INTEGER,
  protein DECIMAL(6,2),
  carbs DECIMAL(6,2),
  fat DECIMAL(6,2)
) AS $$
DECLARE
  goal_rec RECORD;
  bmr_val DECIMAL;
  tdee_val DECIMAL;
  calorie_target INTEGER;
  weight_kg DECIMAL;
BEGIN
  -- Get goal information
  SELECT * INTO goal_rec FROM user_goals WHERE id = user_goal_id;

  -- Convert weight to kg if needed (assume input is in user's preferred unit)
  weight_kg := goal_rec.current_weight;

  -- Calculate BMR
  bmr_val := calculate_bmr(weight_kg, goal_rec.height, goal_rec.age, goal_rec.gender);

  -- Calculate TDEE
  tdee_val := calculate_tdee(bmr_val, goal_rec.activity_level);

  -- Adjust calories based on goal
  CASE goal_rec.goal_type
    WHEN 'lose_weight' THEN
      calorie_target := FLOOR(tdee_val * 0.8); -- 20% deficit
    WHEN 'build_muscle' THEN
      calorie_target := FLOOR(tdee_val * 1.1); -- 10% surplus
    WHEN 'energy' THEN
      calorie_target := FLOOR(tdee_val * 1.05); -- 5% surplus
    ELSE -- maintain
      calorie_target := FLOOR(tdee_val);
  END CASE;

  -- Calculate macros (protein: 25%, carbs: 45%, fat: 30% of calories)
  calories := calorie_target;
  protein := ROUND((calorie_target * 0.25 / 4)::DECIMAL, 2); -- 4 cal per gram
  carbs := ROUND((calorie_target * 0.45 / 4)::DECIMAL, 2); -- 4 cal per gram
  fat := ROUND((calorie_target * 0.30 / 9)::DECIMAL, 2); -- 9 cal per gram

  RETURN QUERY SELECT calories, protein, carbs, fat;
END;
$$ LANGUAGE plpgsql;

-- Function to log goal changes
CREATE OR REPLACE FUNCTION log_goal_changes()
RETURNS TRIGGER AS $$
BEGIN
  -- Log changes to goal history
  IF TG_OP = 'UPDATE' THEN
    -- Check each field for changes
    IF OLD.current_weight != NEW.current_weight THEN
      INSERT INTO user_goal_history (user_id, goal_id, field_name, old_value, new_value)
      VALUES (NEW.user_id, NEW.id, 'current_weight', OLD.current_weight::TEXT, NEW.current_weight::TEXT);
    END IF;

    IF OLD.target_weight != NEW.target_weight THEN
      INSERT INTO user_goal_history (user_id, goal_id, field_name, old_value, new_value)
      VALUES (NEW.user_id, NEW.id, 'target_weight', OLD.target_weight::TEXT, NEW.target_weight::TEXT);
    END IF;

    IF OLD.goal_type != NEW.goal_type THEN
      INSERT INTO user_goal_history (user_id, goal_id, field_name, old_value, new_value)
      VALUES (NEW.user_id, NEW.id, 'goal_type', OLD.goal_type, NEW.goal_type);
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for goal changes
CREATE TRIGGER log_user_goal_changes
  AFTER UPDATE ON user_goals
  FOR EACH ROW EXECUTE FUNCTION log_goal_changes();

-- =====================================================
-- Indexes for Performance
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_user_goals_user_id ON user_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_user_goals_active ON user_goals(user_id, is_active) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_user_goal_history_user_id ON user_goal_history(user_id);
CREATE INDEX IF NOT EXISTS idx_user_goal_history_goal_id ON user_goal_history(goal_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_updated_at ON user_profiles(updated_at);

-- =====================================================
-- Views for Common Queries
-- =====================================================

-- View for complete user profile with goals and preferences
CREATE OR REPLACE VIEW user_complete_profile AS
SELECT
  p.id,
  p.display_name,
  p.avatar_url,
  p.created_at as profile_created_at,
  p.updated_at as profile_updated_at,

  -- Goals
  g.id as goal_id,
  g.goal_type,
  g.target_weight,
  g.target_date,
  g.current_weight,
  g.height,
  g.age,
  g.gender,
  g.activity_level,
  g.bmr,
  g.tdee,
  g.created_at as goal_created_at,

  -- Preferences
  pr.dietary_restrictions,
  pr.calorie_target,
  pr.protein_target,
  pr.carbs_target,
  pr.fat_target,
  pr.water_target,
  pr.measurement_system,
  pr.theme,
  pr.notifications_enabled,
  pr.meal_reminders,
  pr.water_reminders,
  pr.workout_reminders,
  pr.weekly_summary

FROM user_profiles p
LEFT JOIN user_goals g ON p.id = g.user_id AND g.is_active = TRUE
LEFT JOIN user_preferences pr ON p.id = pr.user_id;

-- Grant access to authenticated users
GRANT SELECT ON user_complete_profile TO authenticated;

-- =====================================================
-- Sample Data (for development/testing)
-- =====================================================
-- Uncomment below to insert sample data

/*
-- Sample user profile (replace with actual user ID from auth.users)
INSERT INTO user_profiles (id, display_name)
VALUES ('00000000-0000-0000-0000-000000000001', 'John Doe');

-- Sample user goal
INSERT INTO user_goals (
  user_id, goal_type, target_weight, current_weight, height, age, gender, activity_level
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'lose_weight',
  70.0,
  80.0,
  175.0,
  30,
  'male',
  'moderately_active'
);

-- Sample preferences
INSERT INTO user_preferences (
  user_id, dietary_restrictions, calorie_target, protein_target, carbs_target, fat_target
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  ARRAY['vegetarian'],
  2000,
  125.0,
  250.0,
  67.0
);
*/