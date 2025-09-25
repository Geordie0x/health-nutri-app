import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { OnboardingData, Goal, DietaryPreference, ActivityLevel } from '../types/onboarding';

interface OnboardingStore extends OnboardingData {
  // Actions
  setGoal: (goal: Goal) => void;
  toggleDietaryPreference: (preference: DietaryPreference) => void;
  setActivityLevel: (level: ActivityLevel) => void;
  setCurrentStep: (step: number) => void;
  markStepCompleted: (step: number) => void;
  nextStep: () => void;
  previousStep: () => void;
  resetOnboarding: () => void;
  completeOnboarding: () => void;

  // Computed properties
  canProceed: () => boolean;
  isStepCompleted: (step: number) => boolean;
  getProgress: () => number;
}

const initialState: OnboardingData = {
  goal: null,
  dietaryPreferences: [],
  activityLevel: null,
  completedSteps: [],
  currentStep: 1,
  isCompleted: false,
};

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setGoal: (goal: Goal) => {
        set({ goal });
        get().markStepCompleted(1);
      },

      toggleDietaryPreference: (preference: DietaryPreference) => {
        const currentPreferences = get().dietaryPreferences;
        const newPreferences = currentPreferences.includes(preference)
          ? currentPreferences.filter(p => p !== preference)
          : [...currentPreferences, preference];

        set({ dietaryPreferences: newPreferences });

        // Step 2 is always considered completed (even with no selections - skip option)
        get().markStepCompleted(2);
      },

      setActivityLevel: (activityLevel: ActivityLevel) => {
        set({ activityLevel });
        get().markStepCompleted(3);
      },

      setCurrentStep: (currentStep: number) => {
        set({ currentStep });
      },

      markStepCompleted: (step: number) => {
        const completedSteps = get().completedSteps;
        if (!completedSteps.includes(step)) {
          set({ completedSteps: [...completedSteps, step] });
        }
      },

      nextStep: () => {
        const currentStep = get().currentStep;
        if (currentStep < 3) {
          set({ currentStep: currentStep + 1 });
        }
      },

      previousStep: () => {
        const currentStep = get().currentStep;
        if (currentStep > 1) {
          set({ currentStep: currentStep - 1 });
        }
      },

      resetOnboarding: () => {
        set(initialState);
      },

      completeOnboarding: () => {
        set({
          isCompleted: true,
          completedSteps: [1, 2, 3]
        });
      },

      // Computed properties
      canProceed: () => {
        const { currentStep, goal, activityLevel } = get();

        switch (currentStep) {
          case 1:
            return goal !== null;
          case 2:
            return true; // Step 2 can always be skipped
          case 3:
            return activityLevel !== null;
          default:
            return false;
        }
      },

      isStepCompleted: (step: number) => {
        return get().completedSteps.includes(step);
      },

      getProgress: () => {
        const completedSteps = get().completedSteps.length;
        return completedSteps / 3;
      },
    }),
    {
      name: 'onboarding-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        goal: state.goal,
        dietaryPreferences: state.dietaryPreferences,
        activityLevel: state.activityLevel,
        completedSteps: state.completedSteps,
        currentStep: state.currentStep,
        isCompleted: state.isCompleted,
      }),
    }
  )
);