import { supabase } from '@/lib/supabase';
import { ServiceResponse } from '@/types/user';
import { DailySummary, UserTargets, MealItem, MealsByType } from '@/stores/dashboardStore';

// =============================================================================
// Types for API responses
// =============================================================================

interface FoodLog {
  id: string;
  user_id: string;
  food_name: string;
  portion_size: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snacks';
  logged_at: string;
  created_at: string;
}

interface WaterLog {
  id: string;
  user_id: string;
  amount: number;
  logged_at: string;
}

interface StreakData {
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_log_date: string;
}

// =============================================================================
// Dashboard Service Functions
// =============================================================================

/**
 * Get daily summary including all meals and water intake for a specific date
 */
export const getDailySummary = async (
  userId: string,
  date: string
): Promise<ServiceResponse<DailySummary & { meals: MealsByType }>> => {
  try {
    const startOfDay = `${date}T00:00:00.000Z`;
    const endOfDay = `${date}T23:59:59.999Z`;

    // Fetch food logs for the day
    const { data: foodLogs, error: foodError } = await supabase
      .from('food_logs')
      .select('*')
      .eq('user_id', userId)
      .gte('logged_at', startOfDay)
      .lte('logged_at', endOfDay)
      .order('logged_at', { ascending: true });

    if (foodError) throw foodError;

    // Fetch water logs for the day
    const { data: waterLogs, error: waterError } = await supabase
      .from('water_logs')
      .select('*')
      .eq('user_id', userId)
      .gte('logged_at', startOfDay)
      .lte('logged_at', endOfDay);

    if (waterError) throw waterError;

    // Process food logs into meal structure
    const meals: MealsByType = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
    };

    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFats = 0;

    (foodLogs || []).forEach((log: FoodLog) => {
      const mealItem: MealItem = {
        id: log.id,
        name: log.food_name,
        portion: log.portion_size,
        calories: log.calories,
        protein: log.protein,
        carbs: log.carbs,
        fats: log.fats,
        loggedAt: log.logged_at,
        userId: log.user_id,
      };

      meals[log.meal_type].push(mealItem);

      totalCalories += log.calories;
      totalProtein += log.protein;
      totalCarbs += log.carbs;
      totalFats += log.fats;
    });

    // Calculate total water intake (assuming each log is in glasses)
    const totalWater = (waterLogs || []).reduce(
      (sum: number, log: WaterLog) => sum + log.amount,
      0
    );

    const dailySummary: DailySummary = {
      calories: totalCalories,
      protein: Math.round(totalProtein * 100) / 100,
      carbs: Math.round(totalCarbs * 100) / 100,
      fats: Math.round(totalFats * 100) / 100,
      water: totalWater,
      date,
    };

    return {
      data: { ...dailySummary, meals },
      error: null,
      success: true,
    };
  } catch (error) {
    console.error('Failed to get daily summary:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Failed to get daily summary',
      success: false,
    };
  }
};

/**
 * Get user's daily targets from preferences
 */
export const getUserTargets = async (
  userId: string
): Promise<ServiceResponse<UserTargets>> => {
  try {
    const { data: preferences, error } = await supabase
      .from('user_preferences')
      .select('calorie_target, protein_target, carbs_target, fat_target, water_target')
      .eq('user_id', userId)
      .single();

    if (error) throw error;

    if (!preferences) {
      // Return default targets if no preferences found
      return {
        data: {
          calories: 2000,
          protein: 150,
          carbs: 250,
          fats: 67,
          water: 8,
        },
        error: null,
        success: true,
      };
    }

    const targets: UserTargets = {
      calories: preferences.calorie_target || 2000,
      protein: preferences.protein_target || 150,
      carbs: preferences.carbs_target || 250,
      fats: preferences.fat_target || 67,
      water: preferences.water_target || 8,
    };

    return {
      data: targets,
      error: null,
      success: true,
    };
  } catch (error) {
    console.error('Failed to get user targets:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Failed to get user targets',
      success: false,
    };
  }
};

/**
 * Calculate current streak for user
 */
export const getStreak = async (
  userId: string
): Promise<ServiceResponse<number>> => {
  try {
    // Check if we have streak data in a dedicated table
    const { data: streakData, error: streakError } = await supabase
      .from('user_streaks')
      .select('current_streak, last_log_date')
      .eq('user_id', userId)
      .single();

    if (streakError && streakError.code !== 'PGRST116') {
      throw streakError;
    }

    if (streakData) {
      const lastLogDate = new Date(streakData.last_log_date);
      const today = new Date();
      const diffTime = Math.abs(today.getTime() - lastLogDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // If last log was today or yesterday, return current streak
      if (diffDays <= 1) {
        return {
          data: streakData.current_streak || 0,
          error: null,
          success: true,
        };
      }
    }

    // Fallback: calculate streak from food logs
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: foodLogs, error: logsError } = await supabase
      .from('food_logs')
      .select('logged_at')
      .eq('user_id', userId)
      .gte('logged_at', thirtyDaysAgo.toISOString())
      .order('logged_at', { ascending: false });

    if (logsError) throw logsError;

    if (!foodLogs || foodLogs.length === 0) {
      return { data: 0, error: null, success: true };
    }

    // Calculate consecutive days with logs
    const logDates = [...new Set(
      foodLogs.map(log => new Date(log.logged_at).toDateString())
    )].sort().reverse();

    let streak = 0;
    const today = new Date().toDateString();
    let currentDate = new Date();

    // Check if user logged today or yesterday
    if (logDates.includes(today)) {
      streak = 1;
      currentDate.setDate(currentDate.getDate() - 1);
    } else if (logDates.includes(new Date(Date.now() - 86400000).toDateString())) {
      streak = 1;
      currentDate.setDate(currentDate.getDate() - 2);
    } else {
      return { data: 0, error: null, success: true };
    }

    // Count consecutive days
    while (logDates.includes(currentDate.toDateString())) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    }

    return {
      data: Math.max(0, streak - 1), // Subtract 1 as we started counting from today
      error: null,
      success: true,
    };
  } catch (error) {
    console.error('Failed to get streak:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Failed to get streak',
      success: false,
    };
  }
};

/**
 * Log water intake
 */
export const logWaterIntake = async (
  userId: string,
  amount: number = 1,
  loggedAt?: string
): Promise<ServiceResponse<WaterLog>> => {
  try {
    const { data, error } = await supabase
      .from('water_logs')
      .insert({
        user_id: userId,
        amount,
        logged_at: loggedAt || new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    // Update streak if needed
    await updateUserStreak(userId);

    return {
      data,
      error: null,
      success: true,
    };
  } catch (error) {
    console.error('Failed to log water intake:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Failed to log water intake',
      success: false,
    };
  }
};

/**
 * Delete food log entry
 */
export const deleteFoodLog = async (
  logId: string
): Promise<ServiceResponse<boolean>> => {
  try {
    const { error } = await supabase
      .from('food_logs')
      .delete()
      .eq('id', logId);

    if (error) throw error;

    return {
      data: true,
      error: null,
      success: true,
    };
  } catch (error) {
    console.error('Failed to delete food log:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Failed to delete food log',
      success: false,
    };
  }
};

/**
 * Add new food log entry
 */
export const addFoodLog = async (
  userId: string,
  foodData: {
    food_name: string;
    portion_size: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snacks';
    logged_at?: string;
  }
): Promise<ServiceResponse<FoodLog>> => {
  try {
    const { data, error } = await supabase
      .from('food_logs')
      .insert({
        user_id: userId,
        ...foodData,
        logged_at: foodData.logged_at || new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    // Update streak if needed
    await updateUserStreak(userId);

    return {
      data,
      error: null,
      success: true,
    };
  } catch (error) {
    console.error('Failed to add food log:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Failed to add food log',
      success: false,
    };
  }
};

/**
 * Update user streak (internal helper)
 */
const updateUserStreak = async (userId: string): Promise<void> => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Get or create streak record
    const { data: existing, error: fetchError } = await supabase
      .from('user_streaks')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') {
      throw fetchError;
    }

    // Calculate new streak
    const streakResponse = await getStreak(userId);
    const newStreak = streakResponse.data || 0;

    if (existing) {
      // Update existing record
      await supabase
        .from('user_streaks')
        .update({
          current_streak: newStreak,
          longest_streak: Math.max(existing.longest_streak, newStreak),
          last_log_date: today,
        })
        .eq('user_id', userId);
    } else {
      // Create new record
      await supabase
        .from('user_streaks')
        .insert({
          user_id: userId,
          current_streak: newStreak,
          longest_streak: newStreak,
          last_log_date: today,
        });
    }
  } catch (error) {
    console.error('Failed to update user streak:', error);
  }
};

/**
 * Get weekly progress summary
 */
export const getWeeklyProgress = async (
  userId: string
): Promise<ServiceResponse<{
  thisWeek: DailySummary;
  lastWeek: DailySummary;
  percentageChange: number;
}>> => {
  try {
    const now = new Date();
    const thisWeekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    const lastWeekStart = new Date(thisWeekStart.getTime() - 7 * 24 * 60 * 60 * 1000);
    const lastWeekEnd = new Date(thisWeekStart.getTime() - 1);

    // Get this week's data
    const thisWeekPromises = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(thisWeekStart.getTime() + i * 24 * 60 * 60 * 1000);
      const dateString = date.toISOString().split('T')[0];
      thisWeekPromises.push(getDailySummary(userId, dateString));
    }

    // Get last week's data
    const lastWeekPromises = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(lastWeekStart.getTime() + i * 24 * 60 * 60 * 1000);
      const dateString = date.toISOString().split('T')[0];
      lastWeekPromises.push(getDailySummary(userId, dateString));
    }

    const [thisWeekData, lastWeekData] = await Promise.all([
      Promise.all(thisWeekPromises),
      Promise.all(lastWeekPromises),
    ]);

    // Aggregate weekly totals
    const aggregateWeek = (weekData: any[]) => {
      return weekData.reduce(
        (acc, day) => {
          const data = day.data;
          if (data) {
            return {
              calories: acc.calories + data.calories,
              protein: acc.protein + data.protein,
              carbs: acc.carbs + data.carbs,
              fats: acc.fats + data.fats,
              water: acc.water + data.water,
            };
          }
          return acc;
        },
        { calories: 0, protein: 0, carbs: 0, fats: 0, water: 0 }
      );
    };

    const thisWeek = aggregateWeek(thisWeekData);
    const lastWeek = aggregateWeek(lastWeekData);

    // Calculate percentage change based on calories
    const percentageChange = lastWeek.calories > 0
      ? ((thisWeek.calories - lastWeek.calories) / lastWeek.calories) * 100
      : 0;

    return {
      data: {
        thisWeek: { ...thisWeek, date: 'this_week' },
        lastWeek: { ...lastWeek, date: 'last_week' },
        percentageChange: Math.round(percentageChange * 10) / 10,
      },
      error: null,
      success: true,
    };
  } catch (error) {
    console.error('Failed to get weekly progress:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Failed to get weekly progress',
      success: false,
    };
  }
};

export default {
  getDailySummary,
  getUserTargets,
  getStreak,
  logWaterIntake,
  deleteFoodLog,
  addFoodLog,
  getWeeklyProgress,
};