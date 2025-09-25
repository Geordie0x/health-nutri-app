import React, { useEffect } from 'react';
import { StyleSheet, useColorScheme, AccessibilityInfo } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  interpolate,
  Easing,
} from 'react-native-reanimated';

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

interface AnimatedGradientBackgroundProps {
  step: number;
  children: React.ReactNode;
}

export const AnimatedGradientBackground: React.FC<AnimatedGradientBackgroundProps> = ({
  step,
  children,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const animation = useSharedValue(0);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  useEffect(() => {
    // Check for reduced motion preference
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
  }, []);

  useEffect(() => {
    if (!reducedMotion) {
      animation.value = withRepeat(
        withTiming(1, {
          duration: 8000,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true
      );
    }
  }, [reducedMotion]);

  const getGradientColors = (step: number) => {
    if (isDark) {
      switch (step) {
        case 1:
          return ['#1a2f1a', '#1a2a3a', '#2a1a3a']; // Dark green to blue
        case 2:
          return ['#1a2a3a', '#2a1a3a', '#3a1a2a']; // Blue to purple
        case 3:
          return ['#2a1a3a', '#3a1a2a', '#3a2a1a']; // Purple to pink
        default:
          return ['#1a2f1a', '#1a2a3a', '#2a1a3a'];
      }
    } else {
      switch (step) {
        case 1:
          return ['#34C759', '#007AFF', '#5856D6']; // Green to blue
        case 2:
          return ['#007AFF', '#5856D6', '#AF52DE']; // Blue to purple
        case 3:
          return ['#5856D6', '#AF52DE', '#FF2D92']; // Purple to pink
        default:
          return ['#34C759', '#007AFF', '#5856D6'];
      }
    }
  };

  const animatedStyle = useAnimatedStyle(() => {
    if (reducedMotion) {
      return {};
    }

    const translateX = interpolate(animation.value, [0, 1], [-50, 50]);
    const translateY = interpolate(animation.value, [0, 1], [-30, 30]);
    const scale = interpolate(animation.value, [0, 1], [1, 1.1]);

    return {
      transform: [
        { translateX },
        { translateY },
        { scale },
      ],
    };
  });

  const gradientColors = getGradientColors(step);

  return (
    <AnimatedLinearGradient
      colors={gradientColors}
      style={[styles.gradient, animatedStyle]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      {children}
    </AnimatedLinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
});