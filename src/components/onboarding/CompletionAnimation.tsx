import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  Dimensions,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  withDelay,
  interpolate,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

interface CompletionAnimationProps {
  onComplete: () => void;
  visible: boolean;
}

interface ParticleProps {
  index: number;
  delay: number;
}

const GlassParticle: React.FC<ParticleProps> = ({ index, delay }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotation = useSharedValue(0);

  const startX = (width * 0.5) + (Math.random() - 0.5) * 100;
  const startY = height * 0.5;
  const endX = startX + (Math.random() - 0.5) * 400;
  const endY = startY - Math.random() * 300 - 100;

  useEffect(() => {
    // Stagger particle animations
    const animateParticle = () => {
      scale.value = withSpring(1, { damping: 20, stiffness: 300 });
      opacity.value = withTiming(1, { duration: 200 });

      translateX.value = withTiming(endX - startX, {
        duration: 2000 + Math.random() * 1000,
        easing: Easing.out(Easing.cubic),
      });

      translateY.value = withTiming(endY - startY, {
        duration: 2000 + Math.random() * 1000,
        easing: Easing.out(Easing.cubic),
      });

      rotation.value = withTiming(360 + Math.random() * 360, {
        duration: 2000 + Math.random() * 1000,
        easing: Easing.linear,
      });

      // Fade out
      opacity.value = withDelay(
        1500,
        withTiming(0, { duration: 1000 })
      );
    };

    const timeout = setTimeout(animateParticle, delay);
    return () => clearTimeout(timeout);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    left: startX - 15,
    top: startY - 15,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
      { rotate: `${rotation.value}deg` },
    ],
    opacity: opacity.value,
  }));

  const particleSize = 12 + Math.random() * 18;

  return (
    <Animated.View style={animatedStyle}>
      <BlurView
        intensity={15}
        tint={isDark ? 'dark' : 'light'}
        style={[
          styles.particle,
          {
            width: particleSize,
            height: particleSize,
            borderRadius: particleSize / 2,
            backgroundColor: isDark
              ? `rgba(255, 255, 255, ${0.2 + Math.random() * 0.3})`
              : `rgba(255, 255, 255, ${0.3 + Math.random() * 0.4})`,
            borderColor: isDark
              ? `rgba(255, 255, 255, ${0.3 + Math.random() * 0.2})`
              : `rgba(255, 255, 255, ${0.4 + Math.random() * 0.3})`,
          },
        ]}
      />
    </Animated.View>
  );
};

export const CompletionAnimation: React.FC<CompletionAnimationProps> = ({
  onComplete,
  visible,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const overlayOpacity = useSharedValue(0);
  const modalScale = useSharedValue(0);
  const checkmarkScale = useSharedValue(0);
  const textOpacity = useSharedValue(0);

  const textColor = isDark ? '#FFFFFF' : '#FFFFFF';

  useEffect(() => {
    if (!visible) return;

    // Trigger haptic feedback
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    // Animation sequence
    overlayOpacity.value = withTiming(1, { duration: 300 });

    modalScale.value = withDelay(
      200,
      withSpring(1, { damping: 20, stiffness: 300 })
    );

    checkmarkScale.value = withDelay(
      600,
      withSequence(
        withSpring(1.2, { damping: 15, stiffness: 400 }),
        withSpring(1, { damping: 20, stiffness: 300 })
      )
    );

    textOpacity.value = withDelay(
      800,
      withTiming(1, { duration: 400 })
    );

    // Auto-complete after animation
    const timeout = setTimeout(() => {
      runOnJS(onComplete)();
    }, 3000);

    return () => clearTimeout(timeout);
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ scale: modalScale.value }],
    opacity: interpolate(modalScale.value, [0, 1], [0, 1]),
  }));

  const checkmarkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkmarkScale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));

  if (!visible) return null;

  // Generate particles
  const particles = Array.from({ length: 25 }, (_, index) => (
    <GlassParticle
      key={index}
      index={index}
      delay={index * 100 + Math.random() * 500}
    />
  ));

  return (
    <Animated.View style={[styles.overlay, overlayStyle]} pointerEvents="none">
      {/* Particles */}
      {particles}

      {/* Success Modal */}
      <Animated.View style={[styles.modalContainer, modalStyle]}>
        <BlurView
          intensity={30}
          tint={isDark ? 'dark' : 'light'}
          style={styles.modal}
        >
          {/* Background gradient */}
          <View
            style={[
              styles.modalBackground,
              {
                backgroundColor: isDark
                  ? 'rgba(52, 199, 89, 0.1)'
                  : 'rgba(52, 199, 89, 0.15)',
              },
            ]}
          />

          {/* Checkmark Icon */}
          <Animated.View style={[styles.checkmarkContainer, checkmarkStyle]}>
            <BlurView
              intensity={20}
              tint={isDark ? 'dark' : 'light'}
              style={styles.checkmarkBlur}
            >
              <Ionicons
                name="checkmark"
                size={32}
                color="#34C759"
                accessibilityLabel="Completed"
              />
            </BlurView>
          </Animated.View>

          {/* Success Text */}
          <Animated.View style={[styles.textContainer, textStyle]}>
            <Text style={[styles.successTitle, { color: textColor }]}>
              You're all set!
            </Text>
            <Text style={[styles.successSubtitle, { color: `${textColor}CC` }]}>
              Welcome to your personalized nutrition journey
            </Text>
          </Animated.View>

          {/* Progress Indicators */}
          <View style={styles.progressDots}>
            {[1, 2, 3].map((dot, index) => (
              <Animated.View
                key={dot}
                style={[
                  styles.progressDot,
                  {
                    backgroundColor: '#34C759',
                    opacity: withDelay(
                      1000 + index * 200,
                      withTiming(1, { duration: 300 })
                    ),
                  },
                ]}
              />
            ))}
          </View>
        </BlurView>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  particle: {
    borderWidth: 1,
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    shadowOpacity: 0.3,
    elevation: 4,
  },
  modalContainer: {
    width: width * 0.8,
    maxWidth: 320,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 24,
    shadowOpacity: 0.3,
    elevation: 12,
  },
  modal: {
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  modalBackground: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
  },
  checkmarkContainer: {
    marginBottom: 24,
  },
  checkmarkBlur: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(52, 199, 89, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  successSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  progressDots: {
    flexDirection: 'row',
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    opacity: 0,
  },
});