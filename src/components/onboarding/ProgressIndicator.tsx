import React from 'react';
import { View, StyleSheet, useColorScheme } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  withSpring,
  interpolate,
  useDerivedValue,
} from 'react-native-reanimated';
import { useOnboardingStore } from '../../stores/onboardingStore';

const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

interface ProgressIndicatorProps {
  currentStep: number;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ currentStep }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { isStepCompleted } = useOnboardingStore();

  const steps = [1, 2, 3];

  const getStepState = (stepNumber: number): 'completed' | 'active' | 'upcoming' => {
    if (isStepCompleted(stepNumber)) return 'completed';
    if (stepNumber === currentStep) return 'active';
    return 'upcoming';
  };

  const StepPill: React.FC<{ stepNumber: number; index: number }> = ({ stepNumber, index }) => {
    const state = getStepState(stepNumber);

    const progress = useDerivedValue(() => {
      switch (state) {
        case 'completed':
          return withSpring(1, { damping: 20, stiffness: 300 });
        case 'active':
          return withSpring(0.8, { damping: 20, stiffness: 300 });
        default:
          return withSpring(0, { damping: 20, stiffness: 300 });
      }
    }, [state]);

    const animatedPillStyle = useAnimatedStyle(() => {
      const scale = interpolate(progress.value, [0, 0.8, 1], [1, 1.05, 1]);
      const opacity = interpolate(progress.value, [0, 0.8, 1], [0.6, 1, 1]);

      return {
        transform: [{ scale }],
        opacity,
      };
    });

    const animatedBackgroundStyle = useAnimatedStyle(() => {
      const backgroundOpacity = interpolate(progress.value, [0, 0.8, 1], [0.1, 0.3, 0.4]);

      return {
        backgroundColor: state === 'completed'
          ? `rgba(52, 199, 89, ${backgroundOpacity})`
          : state === 'active'
          ? `rgba(0, 122, 255, ${backgroundOpacity})`
          : `rgba(255, 255, 255, ${backgroundOpacity})`,
      };
    });

    const animatedBorderStyle = useAnimatedStyle(() => {
      const borderOpacity = interpolate(progress.value, [0, 0.8, 1], [0.2, 0.6, 0.8]);

      return {
        borderColor: state === 'completed'
          ? `rgba(52, 199, 89, ${borderOpacity})`
          : state === 'active'
          ? `rgba(0, 122, 255, ${borderOpacity})`
          : `rgba(255, 255, 255, ${borderOpacity})`,
      };
    });

    const animatedGlowStyle = useAnimatedStyle(() => {
      const shadowOpacity = interpolate(progress.value, [0, 0.8, 1], [0, 0.3, 0.2]);

      return {
        shadowOpacity,
        shadowColor: state === 'completed'
          ? '#34C759'
          : state === 'active'
          ? '#007AFF'
          : '#FFFFFF',
      };
    });

    const getStepContent = () => {
      if (state === 'completed') {
        return (
          <Ionicons
            name="checkmark"
            size={16}
            color="#34C759"
            accessibilityLabel={`Step ${stepNumber} completed`}
          />
        );
      }

      if (state === 'active') {
        return (
          <View
            style={[styles.activeIndicator, { backgroundColor: '#007AFF' }]}
            accessibilityLabel={`Step ${stepNumber} active`}
          />
        );
      }

      return (
        <View
          style={[styles.upcomingIndicator, {
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.5)'
          }]}
          accessibilityLabel={`Step ${stepNumber} upcoming`}
        />
      );
    };

    return (
      <Animated.View style={[animatedPillStyle, animatedGlowStyle]}>
        <AnimatedBlurView
          intensity={20}
          tint={isDark ? 'dark' : 'light'}
          style={[
            styles.stepPill,
            animatedBackgroundStyle,
            animatedBorderStyle,
          ]}
        >
          {getStepContent()}
        </AnimatedBlurView>
      </Animated.View>
    );
  };

  const ConnectorLine: React.FC<{ index: number }> = ({ index }) => {
    const isActive = index < currentStep - 1 || isStepCompleted(index + 1);

    const animatedLineStyle = useAnimatedStyle(() => {
      const opacity = withSpring(isActive ? 0.6 : 0.2, { damping: 20, stiffness: 300 });
      const scaleX = withSpring(isActive ? 1 : 0.8, { damping: 20, stiffness: 300 });

      return {
        opacity,
        transform: [{ scaleX }],
        backgroundColor: isActive
          ? (isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(255, 255, 255, 0.8)')
          : (isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.3)'),
      };
    });

    return (
      <Animated.View
        style={[styles.connector, animatedLineStyle]}
        accessibilityElementsHidden={true}
      />
    );
  };

  return (
    <View
      style={styles.container}
      accessible={true}
      accessibilityLabel={`Progress: step ${currentStep} of ${steps.length}`}
      accessibilityRole="progressbar"
    >
      <View style={styles.progressContainer}>
        {steps.map((step, index) => (
          <React.Fragment key={step}>
            <StepPill stepNumber={step} index={index} />
            {index < steps.length - 1 && <ConnectorLine index={index} />}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 24,
    paddingHorizontal: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPill: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 8,
  },
  activeIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  upcomingIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  connector: {
    width: 32,
    height: 2,
    marginHorizontal: 8,
    borderRadius: 1,
  },
});