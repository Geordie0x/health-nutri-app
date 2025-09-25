import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  getUserProfile,
  updateUserProfile,
  createUserProfile,
  getUserCompleteProfile,
} from '@/services/userService';
import {
  UserProfile,
  CreateUserProfileRequest,
  UpdateUserProfileRequest,
  UserCompleteProfile,
  ServiceResponse,
} from '@/types/user';

interface UseUserProfileState {
  profile: UserProfile | null;
  completeProfile: UserCompleteProfile | null;
  loading: boolean;
  error: string | null;
  updating: boolean;
  creating: boolean;
}

interface UseUserProfileActions {
  refreshProfile: () => Promise<void>;
  refreshCompleteProfile: () => Promise<void>;
  updateProfile: (data: UpdateUserProfileRequest) => Promise<ServiceResponse<UserProfile>>;
  createProfile: (data: CreateUserProfileRequest) => Promise<ServiceResponse<UserProfile>>;
  clearError: () => void;
}

interface UseUserProfileReturn extends UseUserProfileState, UseUserProfileActions {}

export const useUserProfile = (): UseUserProfileReturn => {
  const { user } = useAuth();

  const [state, setState] = useState<UseUserProfileState>({
    profile: null,
    completeProfile: null,
    loading: false,
    error: null,
    updating: false,
    creating: false,
  });

  // Fetch basic user profile
  const refreshProfile = useCallback(async () => {
    if (!user?.id) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await getUserProfile(user.id);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          profile: response.data,
          loading: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to fetch profile',
          loading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to fetch profile',
        loading: false,
      }));
    }
  }, [user?.id]);

  // Fetch complete user profile (with goals and preferences)
  const refreshCompleteProfile = useCallback(async () => {
    if (!user?.id) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await getUserCompleteProfile(user.id);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          completeProfile: response.data,
          loading: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to fetch complete profile',
          loading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to fetch complete profile',
        loading: false,
      }));
    }
  }, [user?.id]);

  // Update user profile
  const updateProfile = useCallback(async (
    data: UpdateUserProfileRequest
  ): Promise<ServiceResponse<UserProfile>> => {
    if (!user?.id) {
      return {
        data: null,
        error: 'User not authenticated',
        success: false,
      };
    }

    setState(prev => ({ ...prev, updating: true, error: null }));

    try {
      const response = await updateUserProfile(user.id, data);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          profile: response.data,
          updating: false,
        }));

        // Also refresh complete profile if it was loaded
        if (state.completeProfile) {
          await refreshCompleteProfile();
        }
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to update profile',
          updating: false,
        }));
      }

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update profile';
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
  }, [user?.id, state.completeProfile, refreshCompleteProfile]);

  // Create user profile
  const createProfile = useCallback(async (
    data: CreateUserProfileRequest
  ): Promise<ServiceResponse<UserProfile>> => {
    if (!user?.id) {
      return {
        data: null,
        error: 'User not authenticated',
        success: false,
      };
    }

    setState(prev => ({ ...prev, creating: true, error: null }));

    try {
      const response = await createUserProfile(user.id, data);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          profile: response.data,
          creating: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to create profile',
          creating: false,
        }));
      }

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create profile';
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
  }, [user?.id]);

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Load profile on user change
  useEffect(() => {
    if (user?.id) {
      refreshProfile();
    } else {
      setState({
        profile: null,
        completeProfile: null,
        loading: false,
        error: null,
        updating: false,
        creating: false,
      });
    }
  }, [user?.id, refreshProfile]);

  return {
    // State
    profile: state.profile,
    completeProfile: state.completeProfile,
    loading: state.loading,
    error: state.error,
    updating: state.updating,
    creating: state.creating,

    // Actions
    refreshProfile,
    refreshCompleteProfile,
    updateProfile,
    createProfile,
    clearError,
  };
};

export default useUserProfile;