import { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useOnboardingStore } from '@/stores/onboardingStore';
import {
  integrateOnboardingData,
  validateOnboardingForIntegration,
  OnboardingIntegrationResult,
} from '@/services/onboardingIntegrationService';
import { Gender } from '@/types/user';

interface AdditionalOnboardingData {
  currentWeight: number;
  height: number;
  age: number;
  gender: Gender;
  targetWeight?: number;
  targetDate?: string;
}

interface UseOnboardingIntegrationState {
  integrating: boolean;
  error: string | null;
  result: OnboardingIntegrationResult | null;
}

interface UseOnboardingIntegrationActions {
  integrateOnboarding: (additionalData?: AdditionalOnboardingData) => Promise<OnboardingIntegrationResult>;
  validateOnboarding: (additionalData?: AdditionalOnboardingData) => { isValid: boolean; errors: string[] };
  clearError: () => void;
  clearResult: () => void;
}

interface UseOnboardingIntegrationReturn extends UseOnboardingIntegrationState, UseOnboardingIntegrationActions {}

export const useOnboardingIntegration = (): UseOnboardingIntegrationReturn => {
  const { user } = useAuth();
  const { data: onboardingData, clearData } = useOnboardingStore();

  const [state, setState] = useState<UseOnboardingIntegrationState>({
    integrating: false,
    error: null,
    result: null,
  });

  // Validate onboarding data before integration
  const validateOnboarding = useCallback((
    additionalData?: AdditionalOnboardingData
  ): { isValid: boolean; errors: string[] } => {
    if (!onboardingData) {
      return {
        isValid: false,
        errors: ['Onboarding data not found. Please complete onboarding first.'],
      };
    }

    return validateOnboardingForIntegration(onboardingData, additionalData);
  }, [onboardingData]);

  // Integrate onboarding data with user profile system
  const integrateOnboarding = useCallback(async (
    additionalData?: AdditionalOnboardingData
  ): Promise<OnboardingIntegrationResult> => {
    if (!user?.id) {
      const errorResult: OnboardingIntegrationResult = {
        success: false,
        errors: ['User not authenticated'],
        goalCreated: false,
        preferencesUpdated: false,
      };

      setState(prev => ({ ...prev, error: 'User not authenticated', result: errorResult }));
      return errorResult;
    }

    if (!onboardingData) {
      const errorResult: OnboardingIntegrationResult = {
        success: false,
        errors: ['Onboarding data not found'],
        goalCreated: false,
        preferencesUpdated: false,
      };

      setState(prev => ({ ...prev, error: 'Onboarding data not found', result: errorResult }));
      return errorResult;
    }

    // Validate data before integration
    const validation = validateOnboarding(additionalData);
    if (!validation.isValid) {
      const errorResult: OnboardingIntegrationResult = {
        success: false,
        errors: validation.errors,
        goalCreated: false,
        preferencesUpdated: false,
      };

      setState(prev => ({
        ...prev,
        error: validation.errors.join(', '),
        result: errorResult
      }));
      return errorResult;
    }

    setState(prev => ({ ...prev, integrating: true, error: null, result: null }));

    try {
      const result = await integrateOnboardingData(
        user.id,
        onboardingData,
        additionalData
      );

      setState(prev => ({
        ...prev,
        integrating: false,
        result,
        error: result.success ? null : result.errors.join(', '),
      }));

      // Clear onboarding data if integration was successful
      if (result.success) {
        clearData();
      }

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to integrate onboarding data';
      const errorResult: OnboardingIntegrationResult = {
        success: false,
        errors: [errorMessage],
        goalCreated: false,
        preferencesUpdated: false,
      };

      setState(prev => ({
        ...prev,
        integrating: false,
        error: errorMessage,
        result: errorResult,
      }));

      return errorResult;
    }
  }, [user?.id, onboardingData, validateOnboarding, clearData]);

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Clear result
  const clearResult = useCallback(() => {
    setState(prev => ({ ...prev, result: null }));
  }, []);

  return {
    // State
    integrating: state.integrating,
    error: state.error,
    result: state.result,

    // Actions
    integrateOnboarding,
    validateOnboarding,
    clearError,
    clearResult,
  };
};

export default useOnboardingIntegration;