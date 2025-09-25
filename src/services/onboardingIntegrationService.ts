import { OnboardingData, ActivityLevel as OnboardingActivityLevel } from '@/types/onboarding';
import {
  CreateUserGoalRequest,
  UpdateUserPreferencesRequest,
  GoalType,
  Gender,
  ActivityLevel,
  DietaryRestriction,
} from '@/types/user';
import {
  createUserGoal,
  updateUserPreferencesWithTargets,
  getUserCompleteProfile,
} from '@/services/userService';

// =============================================================================
// Mapping Functions
// =============================================================================

const mapOnboardingGoalToGoalType = (goal: string): GoalType => {
  switch (goal) {
    case 'lose_weight':
      return 'lose_weight';
    case 'stay_healthy':
      return 'maintain';
    case 'build_muscle':
      return 'build_muscle';
    case 'more_energy':
      return 'energy';
    default:
      return 'maintain'; // Default fallback
  }
};

const mapOnboardingActivityToActivityLevel = (activity: OnboardingActivityLevel): ActivityLevel => {
  switch (activity) {
    case 'sedentary':
      return 'sedentary';
    case 'lightly_active':
      return 'lightly_active';
    case 'moderately_active':
      return 'moderately_active';
    case 'very_active':
      return 'very_active';
    default:
      return 'moderately_active'; // Default fallback
  }
};

const mapOnboardingDietaryPreferencesToRestrictions = (preferences: string[]): DietaryRestriction[] => {
  const mappings: Record<string, DietaryRestriction> = {
    'vegetarian': 'vegetarian',
    'vegan': 'vegan',
    'keto': 'keto',
    'paleo': 'paleo',
    'gluten_free': 'gluten_free',
    'halal': 'halal',
    'kosher': 'kosher',
    'no_restrictions': 'high_protein', // Map to high_protein as closest match
  };

  return preferences
    .map(pref => mappings[pref])
    .filter(Boolean) as DietaryRestriction[];
};

// =============================================================================
// Integration Service
// =============================================================================

export interface OnboardingIntegrationResult {
  success: boolean;
  errors: string[];
  goalCreated: boolean;
  preferencesUpdated: boolean;
}

export const integrateOnboardingData = async (
  userId: string,
  onboardingData: OnboardingData,
  additionalData?: {
    currentWeight?: number;
    height?: number;
    age?: number;
    gender?: Gender;
    targetWeight?: number;
    targetDate?: string;
  }
): Promise<OnboardingIntegrationResult> => {
  const errors: string[] = [];
  let goalCreated = false;
  let preferencesUpdated = false;

  try {
    // Check if user already has a complete profile
    const existingProfile = await getUserCompleteProfile(userId);

    // Only create goal if required data is provided and no active goal exists
    if (additionalData?.currentWeight &&
        additionalData?.height &&
        additionalData?.age &&
        additionalData?.gender &&
        (!existingProfile.success || !existingProfile.data?.goal_id)) {

      try {
        const goalRequest: CreateUserGoalRequest = {
          goal_type: mapOnboardingGoalToGoalType(onboardingData.goal),
          current_weight: additionalData.currentWeight,
          height: additionalData.height,
          age: additionalData.age,
          gender: additionalData.gender,
          activity_level: onboardingData.activityLevel ? mapOnboardingActivityToActivityLevel(onboardingData.activityLevel) : 'moderately_active',
          target_weight: additionalData.targetWeight,
          target_date: additionalData.targetDate,
        };

        const goalResponse = await createUserGoal(userId, goalRequest);

        if (goalResponse.success) {
          goalCreated = true;
        } else {
          errors.push(`Failed to create goal: ${goalResponse.error}`);
        }
      } catch (error) {
        errors.push(`Goal creation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Update preferences with onboarding data
    try {
      const dietaryRestrictions = mapOnboardingDietaryPreferencesToRestrictions(
        onboardingData.dietaryPreferences
      );

      const preferencesRequest: Omit<UpdateUserPreferencesRequest, 'calorie_target' | 'protein_target' | 'carbs_target' | 'fat_target'> = {
        dietary_restrictions: dietaryRestrictions,
        // Set default preferences based on onboarding
        measurement_system: 'metric', // Can be adjusted based on user location
        theme: 'auto',
        language: 'en',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        notifications_enabled: true,
        meal_reminders: true,
        water_reminders: true,
        workout_reminders: onboardingData.goal === 'build_muscle' || onboardingData.goal === 'more_energy',
        weekly_summary: true,
      };

      // Use calculated targets if goal was created, otherwise use defaults
      const preferencesResponse = goalCreated
        ? await updateUserPreferencesWithTargets(userId, preferencesRequest)
        : await updateUserPreferencesWithTargets(userId, preferencesRequest);

      if (preferencesResponse.success) {
        preferencesUpdated = true;
      } else {
        errors.push(`Failed to update preferences: ${preferencesResponse.error}`);
      }
    } catch (error) {
      errors.push(`Preferences update error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return {
      success: errors.length === 0,
      errors,
      goalCreated,
      preferencesUpdated,
    };

  } catch (error) {
    errors.push(`Integration error: ${error instanceof Error ? error.message : 'Unknown error'}`);

    return {
      success: false,
      errors,
      goalCreated,
      preferencesUpdated,
    };
  }
};

// =============================================================================
// Validation Helpers
// =============================================================================

export const validateOnboardingForIntegration = (
  onboardingData: OnboardingData,
  additionalData?: {
    currentWeight?: number;
    height?: number;
    age?: number;
    gender?: Gender;
  }
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // Check onboarding data completeness
  if (!onboardingData.goal) {
    errors.push('Goal selection is required');
  }

  if (!onboardingData.activityLevel) {
    errors.push('Activity level selection is required');
  }

  if (!onboardingData.dietaryPreferences || onboardingData.dietaryPreferences.length === 0) {
    errors.push('Dietary preferences selection is required');
  }

  // Check additional data if goal creation is intended
  if (additionalData) {
    if (!additionalData.currentWeight || additionalData.currentWeight <= 0) {
      errors.push('Current weight is required and must be greater than 0');
    }

    if (!additionalData.height || additionalData.height <= 0) {
      errors.push('Height is required and must be greater than 0');
    }

    if (!additionalData.age || additionalData.age < 13 || additionalData.age > 120) {
      errors.push('Age is required and must be between 13 and 120');
    }

    if (!additionalData.gender) {
      errors.push('Gender is required');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// =============================================================================
// Utility Functions
// =============================================================================

export const getRecommendedWaterTarget = (
  weight: number,
  activityLevel: ActivityLevel,
  isMetric = true
): number => {
  // Base water intake: 35ml per kg body weight
  let baseIntake = weight * 0.035; // in liters

  // Adjust for activity level
  const activityMultipliers = {
    sedentary: 1.0,
    lightly_active: 1.1,
    moderately_active: 1.2,
    very_active: 1.3,
  };

  baseIntake *= activityMultipliers[activityLevel];

  // Round to nearest 0.1L
  return Math.round(baseIntake * 10) / 10;
};

export const getRecommendedMacroSplit = (goalType: GoalType) => {
  switch (goalType) {
    case 'lose_weight':
      return {
        protein_percentage: 30, // Higher protein for satiety
        carbs_percentage: 35,
        fat_percentage: 35,
      };
    case 'build_muscle':
      return {
        protein_percentage: 30, // Higher protein for muscle building
        carbs_percentage: 40,
        fat_percentage: 30,
      };
    case 'energy':
      return {
        protein_percentage: 20,
        carbs_percentage: 55, // Higher carbs for energy
        fat_percentage: 25,
      };
    case 'maintain':
    default:
      return {
        protein_percentage: 25,
        carbs_percentage: 45,
        fat_percentage: 30,
      };
  }
};