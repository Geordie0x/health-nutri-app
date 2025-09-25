import React from 'react';
import {
  View,
  StyleSheet,
  useColorScheme,
  TouchableOpacity,
  Text,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  interpolate,
  useDerivedValue,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useOnboardingStore } from '../../stores/onboardingStore';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);
const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);
const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

interface NavigationControlsProps {
  onNext: () => void;
  onBack: () => void;
  onSkip?: () => void;
  showSkip?: boolean;
}

export const NavigationControls: React.FC<NavigationControlsProps> = ({
  onNext,
  onBack,
  onSkip,
  showSkip = false,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { currentStep, canProceed } = useOnboardingStore();

  const canContinue = canProceed();
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === 3;

  // Animation values
  const backButtonScale = useSharedValue(1);
  const continueButtonScale = useSharedValue(1);
  const skipButtonScale = useSharedValue(1);

  const continueButtonOpacity = useDerivedValue(() => {
    return withSpring(canContinue ? 1 : 0.5, { damping: 20, stiffness: 300 });
  }, [canContinue]);

  const BackButton: React.FC = () => {
    const handlePressIn = () => {
      backButtonScale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const handlePressOut = () => {
      backButtonScale.value = withSpring(1, { damping: 15, stiffness: 300 });
    };

    const handlePress = () => {
      onBack();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    };

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: backButtonScale.value }],
      opacity: isFirstStep ? 0.5 : 1,
    }));

    if (isFirstStep) {
      return <View style={styles.buttonSpacer} />;
    }

    return (
      <AnimatedTouchableOpacity
        style={[styles.navButton, animatedStyle]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        activeOpacity={1}
        disabled={isFirstStep}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <AnimatedBlurView
          intensity={20}
          tint={isDark ? 'dark' : 'light'}
          style={[
            styles.buttonBlur,
            {
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderColor: 'rgba(255, 255, 255, 0.2)',
            },
          ]}
        >
          <ChevronLeft size={20} color={isDark ? '#FFFFFF' : '#000000'} />
          <Text
            style={[
              styles.buttonText,
              { color: isDark ? '#FFFFFF' : '#000000' },
            ]}
          >
            Back
          </Text>
        </AnimatedBlurView>
      </AnimatedTouchableOpacity>
    );
  };

  const ContinueButton: React.FC = () => {
    const handlePressIn = () => {
      if (!canContinue) return;
      continueButtonScale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const handlePressOut = () => {
      if (!canContinue) return;
      continueButtonScale.value = withSpring(1, { damping: 15, stiffness: 300 });
    };

    const handlePress = () => {
      if (!canContinue) return;
      onNext();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    };

    const animatedStyle = useAnimatedStyle(() => {
      const brightness = canContinue ? 1 : 0.7;

      return {
        transform: [{ scale: continueButtonScale.value }],
        opacity: continueButtonOpacity.value,
        filter: `brightness(${brightness})`,
      };
    });

    const animatedGradientStyle = useAnimatedStyle(() => {
      const gradientOpacity = interpolate(
        continueButtonOpacity.value,
        [0.5, 1],
        [0.3, 1]
      );

      return {
        opacity: gradientOpacity,
      };
    });

    const animatedGlowStyle = useAnimatedStyle(() => {
      return {
        shadowOpacity: canContinue ? 0.3 : 0.1,
        shadowColor: '#007AFF',
      };
    });

    const buttonText = isLastStep ? 'Complete' : 'Continue';

    return (
      <AnimatedTouchableOpacity
        style={[styles.navButton, styles.continueButton, animatedStyle, animatedGlowStyle]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        activeOpacity={1}
        disabled={!canContinue}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={buttonText}
        accessibilityState={{ disabled: !canContinue }}
      >
        <AnimatedBlurView
          intensity={20}
          tint={isDark ? 'dark' : 'light'}
          style={styles.buttonBlur}
        >
          <AnimatedLinearGradient
            colors={['#007AFF', '#0056CC']}
            style={[StyleSheet.absoluteFill, styles.gradientButton, animatedGradientStyle]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />

          <Text style={[styles.buttonText, { color: '#FFFFFF', fontWeight: '600' }]}>
            {buttonText}
          </Text>
          <ChevronRight size={20} color="#FFFFFF" />
        </AnimatedBlurView>
      </AnimatedTouchableOpacity>
    );
  };

  const SkipButton: React.FC = () => {
    if (!showSkip || currentStep !== 2) return null;

    const handlePressIn = () => {
      skipButtonScale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const handlePressOut = () => {
      skipButtonScale.value = withSpring(1, { damping: 15, stiffness: 300 });
    };

    const handlePress = () => {
      onSkip?.();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    };

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: skipButtonScale.value }],
    }));

    return (
      <AnimatedTouchableOpacity
        style={[styles.skipButton, animatedStyle]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        activeOpacity={1}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel="Skip dietary preferences"
      >
        <AnimatedBlurView
          intensity={15}
          tint={isDark ? 'dark' : 'light'}
          style={[
            styles.skipButtonBlur,
            {
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderColor: 'rgba(255, 255, 255, 0.15)',
            },
          ]}
        >
          <Text
            style={[
              styles.skipButtonText,
              { color: isDark ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 255, 255, 0.9)' },
            ]}
          >
            Skip
          </Text>
        </AnimatedBlurView>
      </AnimatedTouchableOpacity>
    );
  };

  return (
    <>
      {/* Skip Button (centered above main controls) */}
      {showSkip && currentStep === 2 && (
        <View style={styles.skipContainer}>
          <SkipButton />
        </View>
      )}

      {/* Main Navigation Bar */}
      <AnimatedBlurView
        intensity={30}
        tint={isDark ? 'dark' : 'light'}
        style={[
          styles.container,
          {
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderTopColor: 'rgba(255, 255, 255, 0.2)',
          },
        ]}
      >
        {/* Inner highlight */}
        <View
          style={[
            styles.innerHighlight,
            {
              backgroundColor: isDark
                ? 'rgba(255, 255, 255, 0.05)'
                : 'rgba(255, 255, 255, 0.1)',
            },
          ]}
        />

        <View style={styles.buttonsContainer}>
          <BackButton />
          <ContinueButton />
        </View>
      </AnimatedBlurView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 34, // Safe area
    paddingTop: 20,
    paddingHorizontal: 20,
    borderTopWidth: 0.5,
  },
  innerHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navButton: {
    height: 44,
    borderRadius: 22,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 6,
  },
  buttonSpacer: {
    width: 80,
    height: 44,
  },
  continueButton: {
    minWidth: 120,
  },
  buttonBlur: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: 8,
  },
  gradientButton: {
    borderRadius: 22,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  skipContainer: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  skipButton: {
    height: 36,
    borderRadius: 18,
  },
  skipButtonBlur: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: 18,
    borderWidth: 1,
  },
  skipButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});