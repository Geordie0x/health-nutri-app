import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  AccessibilityInfo,
  StatusBar,
  Alert,
} from 'react-native';
import { PanGestureHandler } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedGestureHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

// Components
import { AnimatedGradientBackground } from '../../components/onboarding/AnimatedGradientBackground';
import { ProgressIndicator } from '../../components/onboarding/ProgressIndicator';
import { GoalSelectionStep } from '../../components/onboarding/GoalSelectionStep';
import { DietaryPreferencesStep } from '../../components/onboarding/DietaryPreferencesStep';
import { ActivityLevelStep } from '../../components/onboarding/ActivityLevelStep';
import { NavigationControls } from '../../components/onboarding/NavigationControls';

// Store and utilities
import { useOnboardingStore } from '../../stores/onboardingStore';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface OnboardingScreenProps {
  onComplete: () => void;
}

const SCREEN_WIDTH = 375; // Base width for calculations

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const { user } = useAuth();
  const {
    currentStep,
    goal,
    dietaryPreferences,
    activityLevel,
    setCurrentStep,
    nextStep,
    previousStep,
    canProceed,
    completeOnboarding,
    markStepCompleted,
  } = useOnboardingStore();

  const [reducedMotion, setReducedMotion] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Animation values
  const translateX = useSharedValue(0);
  const backgroundTransition = useSharedValue(currentStep);

  useEffect(() => {
    // Check for reduced motion preference
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
  }, []);

  useEffect(() => {
    // Animate background transition
    backgroundTransition.value = withTiming(currentStep, { duration: 400 });

    // Announce screen change for accessibility
    const stepNames = ['Goal Selection', 'Dietary Preferences', 'Activity Level'];
    AccessibilityInfo.announceForAccessibility(
      `Step ${currentStep}: ${stepNames[currentStep - 1]}`
    );
  }, [currentStep]);

  const submitOnboardingData = async () => {
    if (!user) {
      Alert.alert('Error', 'Please sign in to complete onboarding');
      return;
    }

    setSubmitting(true);

    try {
      // Create user profile with onboarding data
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          goal,
          dietary_preferences: dietaryPreferences,
          activity_level: activityLevel,
          onboarding_completed: true,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        console.error('Error saving onboarding data:', error);
        Alert.alert('Error', 'Failed to save your preferences. Please try again.');
        return;
      }

      // Mark onboarding as completed
      completeOnboarding();

      // Show success and complete
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      onComplete();

    } catch (error) {
      console.error('Error submitting onboarding data:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentStep === 3) {
      // Complete onboarding
      submitOnboardingData();
      return;
    }

    // Move to next step
    if (!reducedMotion) {
      translateX.value = withSpring(-SCREEN_WIDTH, {
        damping: 25,
        stiffness: 300,
      }, (finished) => {
        if (finished) {
          runOnJS(nextStep)();
          translateX.value = 0;
        }
      });
    } else {
      nextStep();
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleBack = () => {
    if (currentStep === 1) return;

    if (!reducedMotion) {
      translateX.value = withSpring(SCREEN_WIDTH, {
        damping: 25,
        stiffness: 300,
      }, (finished) => {
        if (finished) {
          runOnJS(previousStep)();
          translateX.value = 0;
        }
      });
    } else {
      previousStep();
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSkip = () => {
    // Skip dietary preferences (Step 2)
    markStepCompleted(2);
    handleNext();
  };

  // Pan gesture handler for swipe navigation
  const gestureHandler = useAnimatedGestureHandler({
    onStart: (_, context: any) => {
      context.startX = translateX.value;
    },
    onActive: (event, context: any) => {
      if (reducedMotion) return;

      const newTranslateX = context.startX + event.translationX;

      // Limit swipe range
      if (currentStep === 1 && newTranslateX > 0) return;
      if (currentStep === 3 && newTranslateX < 0) return;

      translateX.value = newTranslateX;
    },
    onEnd: (event) => {
      if (reducedMotion) {
        translateX.value = withSpring(0);
        return;
      }

      const velocity = event.velocityX;
      const shouldMoveNext = event.translationX < -50 && velocity < -500;
      const shouldMoveBack = event.translationX > 50 && velocity > 500;

      if (shouldMoveNext && currentStep < 3 && canProceed()) {
        runOnJS(handleNext)();
      } else if (shouldMoveBack && currentStep > 1) {
        runOnJS(handleBack)();
      } else {
        translateX.value = withSpring(0, {
          damping: 20,
          stiffness: 300,
        });
      }
    },
  });

  const animatedContentStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const animatedBackgroundStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(
        backgroundTransition.value,
        [1, 2, 3],
        [1, 0.9, 0.8],
        Extrapolate.CLAMP
      ),
    };
  });

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return <GoalSelectionStep />;
      case 2:
        return <DietaryPreferencesStep />;
      case 3:
        return <ActivityLevelStep />;
      default:
        return <GoalSelectionStep />;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Animated Background */}
      <AnimatedGradientBackground step={currentStep}>
        <Animated.View style={[styles.backgroundOverlay, animatedBackgroundStyle]} />

        <SafeAreaView style={styles.safeArea}>
          {/* Progress Indicator */}
          <ProgressIndicator currentStep={currentStep} />

          {/* Content Area */}
          <PanGestureHandler
            onGestureEvent={gestureHandler}
            enabled={!submitting}
            activeOffsetX={[-20, 20]}
            failOffsetY={[-30, 30]}
          >
            <Animated.View style={[styles.contentContainer, animatedContentStyle]}>
              {renderCurrentStep()}
            </Animated.View>
          </PanGestureHandler>

          {/* Navigation Controls */}
          <NavigationControls
            onNext={handleNext}
            onBack={handleBack}
            onSkip={handleSkip}
            showSkip={currentStep === 2}
          />
        </SafeAreaView>
      </AnimatedGradientBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  safeArea: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    paddingBottom: 120, // Space for navigation controls
  },
});