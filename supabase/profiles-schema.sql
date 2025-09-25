-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,

  -- Onboarding data
  goal TEXT CHECK (goal IN ('lose_weight', 'stay_healthy', 'build_muscle', 'more_energy')),
  dietary_preferences TEXT[] DEFAULT '{}',
  activity_level TEXT CHECK (activity_level IN ('sedentary', 'lightly_active', 'moderately_active', 'very_active')),
  onboarding_completed BOOLEAN DEFAULT FALSE,

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  onboarding_completed_at TIMESTAMP WITH TIME ZONE,

  CONSTRAINT profiles_dietary_preferences_check
  CHECK (
    dietary_preferences <@ ARRAY[
      'vegetarian',
      'vegan',
      'keto',
      'paleo',
      'gluten_free',
      'halal',
      'kosher',
      'no_restrictions'
    ]
  )
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Public profiles are viewable by everyone."
  ON profiles FOR SELECT
  USING ( true );

CREATE POLICY "Users can insert their own profile."
  ON profiles FOR INSERT
  WITH CHECK ( auth.uid() = id );

CREATE POLICY "Users can update own profile."
  ON profiles FOR UPDATE
  USING ( auth.uid() = id );

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Create function to update onboarding completion timestamp
CREATE OR REPLACE FUNCTION public.update_onboarding_completed()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.onboarding_completed = TRUE AND OLD.onboarding_completed = FALSE THEN
    NEW.onboarding_completed_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for onboarding completion
DROP TRIGGER IF EXISTS on_onboarding_completed ON profiles;
CREATE TRIGGER on_onboarding_completed
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE PROCEDURE public.update_onboarding_completed();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS profiles_onboarding_completed_idx ON profiles(onboarding_completed);
CREATE INDEX IF NOT EXISTS profiles_goal_idx ON profiles(goal);
CREATE INDEX IF NOT EXISTS profiles_activity_level_idx ON profiles(activity_level);
CREATE INDEX IF NOT EXISTS profiles_created_at_idx ON profiles(created_at);

-- Insert some example data (optional - remove in production)
-- This is just for testing purposes
INSERT INTO profiles (
  id,
  full_name,
  goal,
  dietary_preferences,
  activity_level,
  onboarding_completed
) VALUES (
  gen_random_uuid(),
  'Test User',
  'lose_weight',
  ARRAY['vegetarian', 'gluten_free'],
  'moderately_active',
  true
) ON CONFLICT (id) DO NOTHING;