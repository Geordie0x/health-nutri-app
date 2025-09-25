import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  getUserPreferences,
  updateUserPreferences,
  updateUserPreferencesWithTargets,
} from '@/services/userService';
import {
  UserPreferences,
  UpdateUserPreferencesRequest,
  ServiceResponse,
  DietaryRestriction,
  MeasurementSystem,
  Theme,
} from '@/types/user';

interface UseUserPreferencesState {
  preferences: UserPreferences | null;
  loading: boolean;
  error: string | null;
  updating: boolean;
}

interface UseUserPreferencesActions {
  refreshPreferences: () => Promise<void>;
  updatePrefs: (data: UpdateUserPreferencesRequest) => Promise<ServiceResponse<UserPreferences>>;
  updatePreferencesWithCalculatedTargets: (data?: Omit<UpdateUserPreferencesRequest, 'calorie_target' | 'protein_target' | 'carbs_target' | 'fat_target'>) => Promise<ServiceResponse<UserPreferences>>;
  updateDietaryRestrictions: (restrictions: DietaryRestriction[]) => Promise<ServiceResponse<UserPreferences>>;
  updateMeasurementSystem: (system: MeasurementSystem) => Promise<ServiceResponse<UserPreferences>>;
  updateTheme: (theme: Theme) => Promise<ServiceResponse<UserPreferences>>;
  updateNotificationSettings: (settings: {
    notifications_enabled?: boolean;
    meal_reminders?: boolean;
    water_reminders?: boolean;
    workout_reminders?: boolean;
    weekly_summary?: boolean;
  }) => Promise<ServiceResponse<UserPreferences>>;
  clearError: () => void;
}

interface UseUserPreferencesReturn extends UseUserPreferencesState, UseUserPreferencesActions {
  // Computed values for easy access
  isDarkMode: boolean;
  isMetric: boolean;
  hasNotifications: boolean;
}

export const useUserPreferences = (): UseUserPreferencesReturn => {
  const { user } = useAuth();

  const [state, setState] = useState<UseUserPreferencesState>({
    preferences: null,
    loading: false,
    error: null,
    updating: false,
  });

  // Fetch user preferences
  const refreshPreferences = useCallback(async () => {
    if (!user?.id) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await getUserPreferences(user.id);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          preferences: response.data,
          loading: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to fetch preferences',
          loading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to fetch preferences',
        loading: false,
      }));
    }
  }, [user?.id]);

  // Update user preferences
  const updatePrefs = useCallback(async (
    data: UpdateUserPreferencesRequest
  ): Promise<ServiceResponse<UserPreferences>> => {
    if (!user?.id) {
      return {
        data: null,
        error: 'User not authenticated',
        success: false,
      };
    }

    setState(prev => ({ ...prev, updating: true, error: null }));

    try {
      const response = await updateUserPreferences(user.id, data);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          preferences: response.data,
          updating: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to update preferences',
          updating: false,
        }));
      }

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update preferences';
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
  }, [user?.id]);

  // Update preferences with calculated targets from active goal
  const updatePreferencesWithCalculatedTargets = useCallback(async (
    data: Omit<UpdateUserPreferencesRequest, 'calorie_target' | 'protein_target' | 'carbs_target' | 'fat_target'> = {}
  ): Promise<ServiceResponse<UserPreferences>> => {
    if (!user?.id) {
      return {
        data: null,
        error: 'User not authenticated',
        success: false,
      };
    }

    setState(prev => ({ ...prev, updating: true, error: null }));

    try {
      const response = await updateUserPreferencesWithTargets(user.id, data);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          preferences: response.data,
          updating: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to update preferences with calculated targets',
          updating: false,
        }));
      }

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update preferences with calculated targets';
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
  }, [user?.id]);

  // Convenience methods for common updates
  const updateDietaryRestrictions = useCallback(async (
    restrictions: DietaryRestriction[]
  ): Promise<ServiceResponse<UserPreferences>> => {
    return updatePrefs({ dietary_restrictions: restrictions });
  }, [updatePrefs]);

  const updateMeasurementSystem = useCallback(async (
    system: MeasurementSystem
  ): Promise<ServiceResponse<UserPreferences>> => {
    return updatePrefs({ measurement_system: system });
  }, [updatePrefs]);

  const updateTheme = useCallback(async (
    theme: Theme
  ): Promise<ServiceResponse<UserPreferences>> => {
    return updatePrefs({ theme });
  }, [updatePrefs]);

  const updateNotificationSettings = useCallback(async (
    settings: {
      notifications_enabled?: boolean;
      meal_reminders?: boolean;
      water_reminders?: boolean;
      workout_reminders?: boolean;
      weekly_summary?: boolean;
    }
  ): Promise<ServiceResponse<UserPreferences>> => {
    return updatePrefs(settings);
  }, [updatePrefs]);

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Load preferences on user change
  useEffect(() => {
    if (user?.id) {
      refreshPreferences();
    } else {
      setState({
        preferences: null,
        loading: false,
        error: null,
        updating: false,
      });
    }
  }, [user?.id, refreshPreferences]);

  // Computed values
  const isDarkMode = state.preferences?.theme === 'dark' ||
    (state.preferences?.theme === 'auto' &&
     // Check system preference in a real app
     false
    );

  const isMetric = state.preferences?.measurement_system === 'metric';

  const hasNotifications = state.preferences?.notifications_enabled === true;

  return {
    // State
    preferences: state.preferences,
    loading: state.loading,
    error: state.error,
    updating: state.updating,

    // Actions
    refreshPreferences,
    updatePrefs,
    updatePreferencesWithCalculatedTargets,
    updateDietaryRestrictions,
    updateMeasurementSystem,
    updateTheme,
    updateNotificationSettings,
    clearError,

    // Computed values
    isDarkMode,
    isMetric,
    hasNotifications,
  };
};

export default useUserPreferences;