import { useEffect, useCallback, useRef } from 'react';
import { AppState } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useDashboardStore } from '@/stores/dashboardStore';
import { logWaterIntake, deleteFoodLog, getWeeklyProgress } from '@/services/dashboardService';

interface UseDashboardOptions {
  autoRefresh?: boolean;
  refreshInterval?: number;
  date?: string;
}

interface UseDashboardReturn {
  // Data
  dailySummary: ReturnType<typeof useDashboardStore>['dailySummary'];
  meals: ReturnType<typeof useDashboardStore>['meals'];
  userTargets: ReturnType<typeof useDashboardStore>['userTargets'];
  streak: ReturnType<typeof useDashboardStore>['streak'];

  // States
  loading: boolean;
  refreshing: boolean;
  error: string | null;

  // Actions
  refresh: () => Promise<void>;
  logWater: (amount?: number) => Promise<void>;
  deleteMealItem: (mealType: keyof ReturnType<typeof useDashboardStore>['meals'], itemId: string) => Promise<void>;
  clearError: () => void;

  // Computed values
  caloriesPercentage: number;
  proteinPercentage: number;
  carbsPercentage: number;
  fatsPercentage: number;
  waterPercentage: number;
  isGoalReached: boolean;

  // Utilities
  getWeeklyProgress: () => Promise<any>;
}

export const useDashboard = (options: UseDashboardOptions = {}): UseDashboardReturn => {
  const {
    autoRefresh = true,
    refreshInterval = 5 * 60 * 1000, // 5 minutes
    date,
  } = options;

  const { user } = useAuth();
  const refreshTimeoutRef = useRef<NodeJS.Timeout>();
  const appStateRef = useRef(AppState.currentState);

  // Store selectors
  const {
    dailySummary,
    meals,
    userTargets,
    streak,
    loading,
    refreshing,
    error,
    fetchDashboardData,
    refreshDashboard,
    deleteMealItem: deleteMealItemStore,
    logWater: logWaterStore,
    setError,
  } = useDashboardStore();

  // Fetch initial data
  useEffect(() => {
    if (user?.id) {
      fetchDashboardData(user.id, date);
    }
  }, [user?.id, date]);

  // Auto-refresh setup
  useEffect(() => {
    if (!autoRefresh || !user?.id) return;

    const setupAutoRefresh = () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }

      refreshTimeoutRef.current = setTimeout(() => {
        fetchDashboardData(user.id, date);
        setupAutoRefresh(); // Schedule next refresh
      }, refreshInterval);
    };

    setupAutoRefresh();

    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, [autoRefresh, user?.id, refreshInterval, date]);

  // App state change handler
  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === 'active' &&
        user?.id
      ) {
        // App became active - refresh data
        fetchDashboardData(user.id, date);
      }
      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription?.remove();
    };
  }, [user?.id, date]);

  // Manual refresh
  const refresh = useCallback(async () => {
    if (!user?.id) return;
    await refreshDashboard(user.id);
  }, [user?.id, refreshDashboard]);

  // Log water with optimistic updates and API call
  const logWater = useCallback(async (amount: number = 1) => {
    if (!user?.id) return;

    try {
      // Optimistic update
      logWaterStore(amount);

      // API call
      const response = await logWaterIntake(user.id, amount);

      if (!response.success) {
        // Rollback optimistic update by refreshing
        await refresh();
        throw new Error(response.error || 'Failed to log water');
      }
    } catch (error) {
      console.error('Failed to log water:', error);
      setError(error instanceof Error ? error.message : 'Failed to log water');
    }
  }, [user?.id, logWaterStore, refresh, setError]);

  // Delete meal item with API call
  const deleteMealItem = useCallback(async (
    mealType: keyof typeof meals,
    itemId: string
  ) => {
    if (!user?.id) return;

    try {
      // Optimistic update
      deleteMealItemStore(mealType, itemId);

      // API call
      const response = await deleteFoodLog(itemId);

      if (!response.success) {
        // Rollback optimistic update by refreshing
        await refresh();
        throw new Error(response.error || 'Failed to delete meal item');
      }
    } catch (error) {
      console.error('Failed to delete meal item:', error);
      setError(error instanceof Error ? error.message : 'Failed to delete meal item');
    }
  }, [user?.id, deleteMealItemStore, refresh, setError]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, [setError]);

  // Get weekly progress
  const getWeeklyProgressData = useCallback(async () => {
    if (!user?.id) return null;

    try {
      const response = await getWeeklyProgress(user.id);
      return response.success ? response.data : null;
    } catch (error) {
      console.error('Failed to get weekly progress:', error);
      return null;
    }
  }, [user?.id]);

  // Computed values
  const caloriesPercentage = dailySummary && userTargets
    ? Math.round((dailySummary.calories / userTargets.calories) * 100)
    : 0;

  const proteinPercentage = dailySummary && userTargets
    ? Math.round((dailySummary.protein / userTargets.protein) * 100)
    : 0;

  const carbsPercentage = dailySummary && userTargets
    ? Math.round((dailySummary.carbs / userTargets.carbs) * 100)
    : 0;

  const fatsPercentage = dailySummary && userTargets
    ? Math.round((dailySummary.fats / userTargets.fats) * 100)
    : 0;

  const waterPercentage = dailySummary && userTargets
    ? Math.round((dailySummary.water / userTargets.water) * 100)
    : 0;

  const isGoalReached = caloriesPercentage >= 80 && caloriesPercentage <= 110;

  return {
    // Data
    dailySummary,
    meals,
    userTargets,
    streak,

    // States
    loading,
    refreshing,
    error,

    // Actions
    refresh,
    logWater,
    deleteMealItem,
    clearError,

    // Computed values
    caloriesPercentage,
    proteinPercentage,
    carbsPercentage,
    fatsPercentage,
    waterPercentage,
    isGoalReached,

    // Utilities
    getWeeklyProgress: getWeeklyProgressData,
  };
};

export default useDashboard;