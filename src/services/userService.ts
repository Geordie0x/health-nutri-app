import { supabase } from '@/lib/supabase';
import {
  UserProfile,
  CreateUserProfileRequest,
  UpdateUserProfileRequest,
  UserGoal,
  CreateUserGoalRequest,
  UpdateUserGoalRequest,
  UserPreferences,
  UpdateUserPreferencesRequest,
  UserCompleteProfile,
  DailyTargets,
  BMRCalculationParams,
  TDEECalculationParams,
  ServiceResponse,
  UserServiceError,
  ValidationResult,
  GoalValidation,
  PreferencesValidation,
  WeightConversion,
  HeightConversion,
  ACTIVITY_MULTIPLIERS,
  GOAL_CALORIE_ADJUSTMENTS,
  DEFAULT_MACRO_SPLIT,
  CALORIES_PER_GRAM,
  GoalType,
  Gender,
  ActivityLevel,
  MeasurementSystem,
} from '@/types/user';

// =============================================================================
// Validation Functions
// =============================================================================

export const validateUserGoal = (goal: CreateUserGoalRequest | UpdateUserGoalRequest): GoalValidation => {
  const errors: string[] = [];

  if ('current_weight' in goal && goal.current_weight !== undefined) {
    if (goal.current_weight <= 0 || goal.current_weight > 1000) {
      errors.push('Current weight must be between 1 and 1000');
    }
  }

  if ('height' in goal && goal.height !== undefined) {
    if (goal.height <= 0 || goal.height > 300) {
      errors.push('Height must be between 1 and 300');
    }
  }

  if ('age' in goal && goal.age !== undefined) {
    if (goal.age < 13 || goal.age > 120) {
      errors.push('Age must be between 13 and 120');
    }
  }

  if ('target_weight' in goal && goal.target_weight !== undefined && goal.target_weight !== null) {
    if (goal.target_weight <= 0 || goal.target_weight > 1000) {
      errors.push('Target weight must be between 1 and 1000');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateUserPreferences = (preferences: UpdateUserPreferencesRequest): PreferencesValidation => {
  const errors: string[] = [];

  if (preferences.calorie_target !== undefined) {
    if (preferences.calorie_target < 1000 || preferences.calorie_target > 5000) {
      errors.push('Calorie target must be between 1000 and 5000');
    }
  }

  if (preferences.protein_target !== undefined) {
    if (preferences.protein_target < 0 || preferences.protein_target > 500) {
      errors.push('Protein target must be between 0 and 500g');
    }
  }

  if (preferences.carbs_target !== undefined) {
    if (preferences.carbs_target < 0 || preferences.carbs_target > 1000) {
      errors.push('Carbs target must be between 0 and 1000g');
    }
  }

  if (preferences.fat_target !== undefined) {
    if (preferences.fat_target < 0 || preferences.fat_target > 300) {
      errors.push('Fat target must be between 0 and 300g');
    }
  }

  if (preferences.water_target !== undefined) {
    if (preferences.water_target < 0.5 || preferences.water_target > 10) {
      errors.push('Water target must be between 0.5 and 10 liters');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// =============================================================================
// Calculation Functions
// =============================================================================

export const calculateBMR = (params: BMRCalculationParams): number => {
  const { weight_kg, height_cm, age, gender } = params;

  // Mifflin-St Jeor Equation
  switch (gender) {
    case 'male':
      return 10 * weight_kg + 6.25 * height_cm - 5 * age + 5;
    case 'female':
      return 10 * weight_kg + 6.25 * height_cm - 5 * age - 161;
    case 'other':
      // Use average of male and female formulas
      return 10 * weight_kg + 6.25 * height_cm - 5 * age - 78;
    default:
      throw new Error('Invalid gender provided for BMR calculation');
  }
};

export const calculateTDEE = (params: TDEECalculationParams): number => {
  const { bmr, activity_level } = params;
  const multiplier = ACTIVITY_MULTIPLIERS[activity_level];
  return bmr * multiplier;
};

export const calculateDailyTargets = (
  tdee: number,
  goalType: GoalType,
  macroSplit = DEFAULT_MACRO_SPLIT
): DailyTargets => {
  const calorieAdjustment = GOAL_CALORIE_ADJUSTMENTS[goalType];
  const targetCalories = Math.round(tdee * calorieAdjustment);

  const proteinCalories = (targetCalories * macroSplit.protein_percentage) / 100;
  const carbsCalories = (targetCalories * macroSplit.carbs_percentage) / 100;
  const fatCalories = (targetCalories * macroSplit.fat_percentage) / 100;

  return {
    calories: targetCalories,
    protein: Math.round((proteinCalories / CALORIES_PER_GRAM.protein) * 100) / 100,
    carbs: Math.round((carbsCalories / CALORIES_PER_GRAM.carbs) * 100) / 100,
    fat: Math.round((fatCalories / CALORIES_PER_GRAM.fat) * 100) / 100,
  };
};

// =============================================================================
// Conversion Functions
// =============================================================================

export const convertWeight = (weight: number, fromUnit: 'kg' | 'lbs'): WeightConversion => {
  if (fromUnit === 'kg') {
    return {
      kg: weight,
      lbs: Math.round(weight * 2.20462 * 100) / 100,
    };
  } else {
    return {
      kg: Math.round((weight / 2.20462) * 100) / 100,
      lbs: weight,
    };
  }
};

export const convertHeight = (height: number, fromUnit: 'cm' | 'in'): HeightConversion => {
  if (fromUnit === 'cm') {
    const totalInches = height / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round((totalInches % 12) * 100) / 100;

    return {
      cm: height,
      feet,
      inches,
      total_inches: Math.round(totalInches * 100) / 100,
    };
  } else {
    return {
      cm: Math.round(height * 2.54 * 100) / 100,
      feet: Math.floor(height / 12),
      inches: height % 12,
      total_inches: height,
    };
  }
};

// =============================================================================
// Database Service Functions
// =============================================================================

const handleServiceError = (error: any): UserServiceError => {
  console.error('UserService Error:', error);

  return {
    code: error.code || 'UNKNOWN_ERROR',
    message: error.message || 'An unexpected error occurred',
    details: error.details || error,
  };
};

// User Profile CRUD Operations
export const createUserProfile = async (
  userId: string,
  profileData: CreateUserProfileRequest
): Promise<ServiceResponse<UserProfile>> => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .insert({
        id: userId,
        ...profileData,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      data,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};

export const updateUserProfile = async (
  userId: string,
  profileData: UpdateUserProfileRequest
): Promise<ServiceResponse<UserProfile>> => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .update({
        ...profileData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    return {
      data,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};

export const getUserProfile = async (userId: string): Promise<ServiceResponse<UserProfile>> => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;

    return {
      data,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};

// User Goals CRUD Operations
export const createUserGoal = async (
  userId: string,
  goalData: CreateUserGoalRequest
): Promise<ServiceResponse<UserGoal>> => {
  try {
    // Validate goal data
    const validation = validateUserGoal(goalData);
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    // Calculate BMR and TDEE
    const bmr = calculateBMR({
      weight_kg: goalData.current_weight,
      height_cm: goalData.height,
      age: goalData.age,
      gender: goalData.gender,
    });

    const tdee = calculateTDEE({
      bmr,
      activity_level: goalData.activity_level,
    });

    // Deactivate any existing active goals
    await supabase
      .from('user_goals')
      .update({ is_active: false })
      .eq('user_id', userId)
      .eq('is_active', true);

    // Create new goal
    const { data, error } = await supabase
      .from('user_goals')
      .insert({
        user_id: userId,
        ...goalData,
        bmr: Math.round(bmr * 100) / 100,
        tdee: Math.round(tdee * 100) / 100,
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      data,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};

export const updateUserGoals = async (
  goalId: string,
  goalData: UpdateUserGoalRequest
): Promise<ServiceResponse<UserGoal>> => {
  try {
    // Validate goal data
    const validation = validateUserGoal(goalData);
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    // Get current goal to check if BMR/TDEE need recalculation
    const { data: currentGoal, error: fetchError } = await supabase
      .from('user_goals')
      .select('*')
      .eq('id', goalId)
      .single();

    if (fetchError) throw fetchError;

    let updateData = { ...goalData };

    // Recalculate BMR/TDEE if relevant fields changed
    const bmrFields = ['current_weight', 'height', 'age', 'gender'];
    const tdeeFields = ['activity_level'];
    const needsBMRRecalc = bmrFields.some(field => goalData[field as keyof UpdateUserGoalRequest] !== undefined);
    const needsTDEERecalc = tdeeFields.some(field => goalData[field as keyof UpdateUserGoalRequest] !== undefined) || needsBMRRecalc;

    if (needsBMRRecalc || needsTDEERecalc) {
      const bmrParams = {
        weight_kg: goalData.current_weight ?? currentGoal.current_weight,
        height_cm: goalData.height ?? currentGoal.height,
        age: goalData.age ?? currentGoal.age,
        gender: goalData.gender ?? currentGoal.gender,
      };

      const bmr = calculateBMR(bmrParams);
      const tdee = calculateTDEE({
        bmr,
        activity_level: goalData.activity_level ?? currentGoal.activity_level,
      });

      updateData.bmr = Math.round(bmr * 100) / 100;
      updateData.tdee = Math.round(tdee * 100) / 100;
    }

    const { data, error } = await supabase
      .from('user_goals')
      .update({
        ...updateData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', goalId)
      .select()
      .single();

    if (error) throw error;

    return {
      data,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};

export const getUserGoals = async (userId: string, activeOnly = false): Promise<ServiceResponse<UserGoal[]>> => {
  try {
    let query = supabase
      .from('user_goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (activeOnly) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      data: data || [],
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};

export const getActiveUserGoal = async (userId: string): Promise<ServiceResponse<UserGoal | null>> => {
  try {
    const { data, error } = await supabase
      .from('user_goals')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned

    return {
      data: data || null,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};

// User Preferences CRUD Operations
export const updateUserPreferences = async (
  userId: string,
  preferencesData: UpdateUserPreferencesRequest
): Promise<ServiceResponse<UserPreferences>> => {
  try {
    // Validate preferences data
    const validation = validateUserPreferences(preferencesData);
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    const { data, error } = await supabase
      .from('user_preferences')
      .update({
        ...preferencesData,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    return {
      data,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};

export const getUserPreferences = async (userId: string): Promise<ServiceResponse<UserPreferences>> => {
  try {
    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) throw error;

    return {
      data,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};

// Complete User Profile
export const getUserCompleteProfile = async (userId: string): Promise<ServiceResponse<UserCompleteProfile>> => {
  try {
    const { data, error } = await supabase
      .from('user_complete_profile')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;

    return {
      data,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};

// Daily Targets Calculation
export const calculateUserDailyTargets = async (userId: string): Promise<ServiceResponse<DailyTargets>> => {
  try {
    // Get active goal for the user
    const goalResponse = await getActiveUserGoal(userId);
    if (!goalResponse.success || !goalResponse.data) {
      throw new Error('No active goal found for user');
    }

    const goal = goalResponse.data;

    if (!goal.tdee) {
      throw new Error('TDEE not calculated for user goal');
    }

    const targets = calculateDailyTargets(goal.tdee, goal.goal_type);

    return {
      data: targets,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};

// Update User Preferences with Calculated Targets
export const updateUserPreferencesWithTargets = async (
  userId: string,
  additionalPreferences: Omit<UpdateUserPreferencesRequest, 'calorie_target' | 'protein_target' | 'carbs_target' | 'fat_target'> = {}
): Promise<ServiceResponse<UserPreferences>> => {
  try {
    // Calculate daily targets
    const targetsResponse = await calculateUserDailyTargets(userId);
    if (!targetsResponse.success || !targetsResponse.data) {
      throw new Error('Failed to calculate daily targets');
    }

    const targets = targetsResponse.data;

    // Update preferences with calculated targets
    return updateUserPreferences(userId, {
      ...additionalPreferences,
      calorie_target: targets.calories,
      protein_target: targets.protein,
      carbs_target: targets.carbs,
      fat_target: targets.fat,
    });
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};

// Utility function to refresh all calculated values for a user
export const refreshUserCalculations = async (userId: string): Promise<ServiceResponse<boolean>> => {
  try {
    // Get active goal
    const goalResponse = await getActiveUserGoal(userId);
    if (!goalResponse.success || !goalResponse.data) {
      throw new Error('No active goal found for user');
    }

    const goal = goalResponse.data;

    // Recalculate BMR and TDEE
    const bmr = calculateBMR({
      weight_kg: goal.current_weight,
      height_cm: goal.height,
      age: goal.age,
      gender: goal.gender,
    });

    const tdee = calculateTDEE({
      bmr,
      activity_level: goal.activity_level,
    });

    // Update goal with new calculations
    const updateGoalResponse = await supabase
      .from('user_goals')
      .update({
        bmr: Math.round(bmr * 100) / 100,
        tdee: Math.round(tdee * 100) / 100,
        updated_at: new Date().toISOString(),
      })
      .eq('id', goal.id);

    if (updateGoalResponse.error) throw updateGoalResponse.error;

    // Update preferences with new targets
    const targetsResponse = await updateUserPreferencesWithTargets(userId);
    if (!targetsResponse.success) {
      throw new Error('Failed to update preferences with new targets');
    }

    return {
      data: true,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: handleServiceError(error).message,
      success: false,
    };
  }
};