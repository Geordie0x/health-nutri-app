// User Profile Types
export interface UserProfile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateUserProfileRequest {
  display_name?: string;
  avatar_url?: string;
}

export interface UpdateUserProfileRequest {
  display_name?: string;
  avatar_url?: string;
}

// User Goals Types
export type GoalType = 'lose_weight' | 'maintain' | 'build_muscle' | 'energy';
export type Gender = 'male' | 'female' | 'other';
export type ActivityLevel = 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active';

export interface UserGoal {
  id: string;
  user_id: string;
  goal_type: GoalType;
  target_weight: number | null;
  target_date: string | null;
  current_weight: number;
  height: number;
  age: number;
  gender: Gender;
  activity_level: ActivityLevel;
  bmr: number | null;
  tdee: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateUserGoalRequest {
  goal_type: GoalType;
  target_weight?: number;
  target_date?: string;
  current_weight: number;
  height: number;
  age: number;
  gender: Gender;
  activity_level: ActivityLevel;
}

export interface UpdateUserGoalRequest {
  goal_type?: GoalType;
  target_weight?: number | null;
  target_date?: string | null;
  current_weight?: number;
  height?: number;
  age?: number;
  gender?: Gender;
  activity_level?: ActivityLevel;
}

// User Preferences Types
export type DietaryRestriction =
  | 'vegetarian'
  | 'vegan'
  | 'keto'
  | 'paleo'
  | 'gluten_free'
  | 'dairy_free'
  | 'nut_free'
  | 'halal'
  | 'kosher'
  | 'low_sodium'
  | 'low_carb'
  | 'high_protein';

export type MeasurementSystem = 'metric' | 'imperial';
export type Theme = 'light' | 'dark' | 'auto';

export interface UserPreferences {
  id: string;
  user_id: string;
  dietary_restrictions: DietaryRestriction[];
  calorie_target: number;
  protein_target: number;
  carbs_target: number;
  fat_target: number;
  water_target: number;
  measurement_system: MeasurementSystem;
  theme: Theme;
  language: string;
  timezone: string;
  notifications_enabled: boolean;
  meal_reminders: boolean;
  water_reminders: boolean;
  workout_reminders: boolean;
  weekly_summary: boolean;
  created_at: string;
  updated_at: string;
}

export interface UpdateUserPreferencesRequest {
  dietary_restrictions?: DietaryRestriction[];
  calorie_target?: number;
  protein_target?: number;
  carbs_target?: number;
  fat_target?: number;
  water_target?: number;
  measurement_system?: MeasurementSystem;
  theme?: Theme;
  language?: string;
  timezone?: string;
  notifications_enabled?: boolean;
  meal_reminders?: boolean;
  water_reminders?: boolean;
  workout_reminders?: boolean;
  weekly_summary?: boolean;
}

// Goal History Types
export interface UserGoalHistory {
  id: string;
  user_id: string;
  goal_id: string;
  field_name: string;
  old_value: string | null;
  new_value: string | null;
  created_at: string;
}

// Complete Profile View Type
export interface UserCompleteProfile {
  // Profile data
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  profile_created_at: string;
  profile_updated_at: string;

  // Goal data
  goal_id: string | null;
  goal_type: GoalType | null;
  target_weight: number | null;
  target_date: string | null;
  current_weight: number | null;
  height: number | null;
  age: number | null;
  gender: Gender | null;
  activity_level: ActivityLevel | null;
  bmr: number | null;
  tdee: number | null;
  goal_created_at: string | null;

  // Preferences data
  dietary_restrictions: DietaryRestriction[];
  calorie_target: number;
  protein_target: number;
  carbs_target: number;
  fat_target: number;
  water_target: number;
  measurement_system: MeasurementSystem;
  theme: Theme;
  notifications_enabled: boolean;
  meal_reminders: boolean;
  water_reminders: boolean;
  workout_reminders: boolean;
  weekly_summary: boolean;
}

// Calculation Types
export interface DailyTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface BMRCalculationParams {
  weight_kg: number;
  height_cm: number;
  age: number;
  gender: Gender;
}

export interface TDEECalculationParams {
  bmr: number;
  activity_level: ActivityLevel;
}

export interface MacroSplit {
  protein_percentage: number;
  carbs_percentage: number;
  fat_percentage: number;
}

// Weight and Height Conversion Types
export interface WeightConversion {
  kg: number;
  lbs: number;
}

export interface HeightConversion {
  cm: number;
  feet: number;
  inches: number;
  total_inches: number;
}

// Validation Types
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface GoalValidation extends ValidationResult {
  field?: keyof CreateUserGoalRequest | keyof UpdateUserGoalRequest;
}

export interface PreferencesValidation extends ValidationResult {
  field?: keyof UpdateUserPreferencesRequest;
}

// Service Response Types
export interface ServiceResponse<T> {
  data: T | null;
  error: string | null;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// Error Types
export interface UserServiceError {
  code: string;
  message: string;
  details?: any;
}

// Utility Types
export type PartialUserGoal = Partial<UserGoal>;
export type PartialUserPreferences = Partial<UserPreferences>;
export type RequiredUserGoalFields = Pick<UserGoal, 'goal_type' | 'current_weight' | 'height' | 'age' | 'gender' | 'activity_level'>;

// Constants as types
export const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
} as const;

export const GOAL_CALORIE_ADJUSTMENTS = {
  lose_weight: 0.8, // 20% deficit
  maintain: 1.0, // maintenance
  build_muscle: 1.1, // 10% surplus
  energy: 1.05, // 5% surplus
} as const;

export const DEFAULT_MACRO_SPLIT: MacroSplit = {
  protein_percentage: 25,
  carbs_percentage: 45,
  fat_percentage: 30,
} as const;

export const CALORIES_PER_GRAM = {
  protein: 4,
  carbs: 4,
  fat: 9,
} as const;