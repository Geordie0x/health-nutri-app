import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  createUserGoal,
  updateUserGoals,
  getUserGoals,
  getActiveUserGoal,
  calculateUserDailyTargets,
  refreshUserCalculations,
} from '@/services/userService';
import {
  UserGoal,
  CreateUserGoalRequest,
  UpdateUserGoalRequest,
  DailyTargets,
  ServiceResponse,
} from '@/types/user';

interface UseUserGoalsState {
  goals: UserGoal[];
  activeGoal: UserGoal | null;
  dailyTargets: DailyTargets | null;
  loading: boolean;
  error: string | null;
  creating: boolean;
  updating: boolean;
  calculating: boolean;
  refreshing: boolean;
}

interface UseUserGoalsActions {
  refreshGoals: () => Promise<void>;
  refreshActiveGoal: () => Promise<void>;
  refreshDailyTargets: () => Promise<void>;
  refreshCalculations: () => Promise<void>;
  createGoal: (data: CreateUserGoalRequest) => Promise<ServiceResponse<UserGoal>>;
  updateGoal: (goalId: string, data: UpdateUserGoalRequest) => Promise<ServiceResponse<UserGoal>>;
  clearError: () => void;
}

interface UseUserGoalsReturn extends UseUserGoalsState, UseUserGoalsActions {}

export const useUserGoals = (options: { loadAllGoals?: boolean; loadDailyTargets?: boolean } = {}): UseUserGoalsReturn => {
  const { loadAllGoals = false, loadDailyTargets = true } = options;
  const { user } = useAuth();

  const [state, setState] = useState<UseUserGoalsState>({
    goals: [],
    activeGoal: null,
    dailyTargets: null,
    loading: false,
    error: null,
    creating: false,
    updating: false,
    calculating: false,
    refreshing: false,
  });

  // Fetch all user goals
  const refreshGoals = useCallback(async () => {
    if (!user?.id) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await getUserGoals(user.id, false);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          goals: response.data || [],
          loading: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to fetch goals',
          loading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to fetch goals',
        loading: false,
      }));
    }
  }, [user?.id]);

  // Fetch active user goal
  const refreshActiveGoal = useCallback(async () => {
    if (!user?.id) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await getActiveUserGoal(user.id);

      if (response.success) {
        setState(prev => ({
          ...prev,
          activeGoal: response.data,
          loading: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to fetch active goal',
          loading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to fetch active goal',
        loading: false,
      }));
    }
  }, [user?.id]);

  // Fetch daily targets based on active goal
  const refreshDailyTargets = useCallback(async () => {
    if (!user?.id) return;

    setState(prev => ({ ...prev, calculating: true, error: null }));

    try {
      const response = await calculateUserDailyTargets(user.id);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          dailyTargets: response.data,
          calculating: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to calculate daily targets',
          calculating: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to calculate daily targets',
        calculating: false,
      }));
    }
  }, [user?.id]);

  // Refresh all calculations (BMR, TDEE, daily targets)
  const refreshCalculations = useCallback(async () => {
    if (!user?.id) return;

    setState(prev => ({ ...prev, refreshing: true, error: null }));

    try {
      const response = await refreshUserCalculations(user.id);

      if (response.success) {
        // Refresh active goal and daily targets
        await Promise.all([
          refreshActiveGoal(),
          loadDailyTargets ? refreshDailyTargets() : Promise.resolve(),
        ]);

        setState(prev => ({
          ...prev,
          refreshing: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to refresh calculations',
          refreshing: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to refresh calculations',
        refreshing: false,
      }));
    }
  }, [user?.id, refreshActiveGoal, loadDailyTargets, refreshDailyTargets]);

  // Create new user goal
  const createGoal = useCallback(async (
    data: CreateUserGoalRequest
  ): Promise<ServiceResponse<UserGoal>> => {
    if (!user?.id) {
      return {
        data: null,
        error: 'User not authenticated',
        success: false,
      };
    }

    setState(prev => ({ ...prev, creating: true, error: null }));

    try {
      const response = await createUserGoal(user.id, data);

      if (response.success && response.data) {
        // Refresh active goal and daily targets
        await Promise.all([
          refreshActiveGoal(),
          loadDailyTargets ? refreshDailyTargets() : Promise.resolve(),
          loadAllGoals ? refreshGoals() : Promise.resolve(),
        ]);

        setState(prev => ({
          ...prev,
          creating: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to create goal',
          creating: false,
        }));
      }

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create goal';
      setState(prev => ({
        ...prev,
        error: errorMessage,
        creating: false,
      }));

      return {
        data: null,
        error: errorMessage,
        success: false,
      };
    }
  }, [user?.id, refreshActiveGoal, refreshDailyTargets, refreshGoals, loadAllGoals, loadDailyTargets]);

  // Update user goal
  const updateGoal = useCallback(async (
    goalId: string,
    data: UpdateUserGoalRequest
  ): Promise<ServiceResponse<UserGoal>> => {
    setState(prev => ({ ...prev, updating: true, error: null }));

    try {
      const response = await updateUserGoals(goalId, data);

      if (response.success && response.data) {
        // Refresh active goal and daily targets if this was the active goal
        if (state.activeGoal?.id === goalId) {
          await Promise.all([
            refreshActiveGoal(),
            loadDailyTargets ? refreshDailyTargets() : Promise.resolve(),
          ]);
        }

        // Refresh all goals if we're loading them
        if (loadAllGoals) {
          await refreshGoals();
        }

        setState(prev => ({
          ...prev,
          updating: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to update goal',
          updating: false,
        }));
      }

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update goal';
      setState(prev => ({
        ...prev,
        error: errorMessage,
        updating: false,
      }));

      return {
        data: null,
        error: errorMessage,
        success: false,
      };
    }
  }, [state.activeGoal?.id, refreshActiveGoal, refreshDailyTargets, loadAllGoals, refreshGoals, loadDailyTargets]);

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Load goals on user change
  useEffect(() => {
    if (user?.id) {
      const promises: Promise<void>[] = [refreshActiveGoal()];

      if (loadAllGoals) {
        promises.push(refreshGoals());
      }

      if (loadDailyTargets) {
        promises.push(refreshDailyTargets());
      }

      Promise.all(promises).catch(console.error);
    } else {
      setState({
        goals: [],
        activeGoal: null,
        dailyTargets: null,
        loading: false,
        error: null,
        creating: false,
        updating: false,
        calculating: false,
        refreshing: false,
      });
    }
  }, [user?.id, loadAllGoals, loadDailyTargets, refreshActiveGoal, refreshGoals, refreshDailyTargets]);

  return {
    // State
    goals: state.goals,
    activeGoal: state.activeGoal,
    dailyTargets: state.dailyTargets,
    loading: state.loading,
    error: state.error,
    creating: state.creating,
    updating: state.updating,
    calculating: state.calculating,
    refreshing: state.refreshing,

    // Actions
    refreshGoals,
    refreshActiveGoal,
    refreshDailyTargets,
    refreshCalculations,
    createGoal,
    updateGoal,
    clearError,
  };
};

export default useUserGoals;