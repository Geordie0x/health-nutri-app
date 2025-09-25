export type Goal = 'lose_weight' | 'stay_healthy' | 'build_muscle' | 'more_energy';

export type DietaryPreference =
  | 'vegetarian'
  | 'vegan'
  | 'keto'
  | 'paleo'
  | 'gluten_free'
  | 'halal'
  | 'kosher'
  | 'no_restrictions';

export type ActivityLevel = 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active';

export interface OnboardingData {
  goal: Goal | null;
  dietaryPreferences: DietaryPreference[];
  activityLevel: ActivityLevel | null;
  completedSteps: number[];
  currentStep: number;
  isCompleted: boolean;
}

export interface GoalOption {
  id: Goal;
  label: string;
  description: string;
  icon: string;
}

export interface DietaryOption {
  id: DietaryPreference;
  label: string;
  icon: string;
}

export interface ActivityOption {
  id: ActivityLevel;
  label: string;
  description: string;
  frequency: string;
  icon: string;
}