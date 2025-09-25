import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  useColorScheme,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  withRepeat,
  useSharedValue,
  interpolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);
const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

export interface GlassBadgeProps {
  label: string;
  variant?: 'protein' | 'carbs' | 'fats' | 'default' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  icon?: keyof typeof Ionicons.glyphMap;
  count?: number;
  removable?: boolean;
  showDot?: boolean;
  pulsing?: boolean;
  onRemove?: () => void;
  onPress?: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const GlassBadge: React.FC<GlassBadgeProps> = ({
  label,
  variant = 'default',
  size = 'md',
  icon,
  count,
  removable = false,
  showDot = false,
  pulsing = false,
  onRemove,
  onPress,
  style,
  textStyle,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Animation values
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const removeScale = useSharedValue(1);

  const getVariantColors = (variant: string) => {
    switch (variant) {
      case 'protein':
        return {
          backgroundColor: isDark ? 'rgba(255, 45, 85, 0.2)' : 'rgba(255, 45, 85, 0.15)',
          borderColor: isDark ? 'rgba(255, 45, 85, 0.4)' : 'rgba(255, 45, 85, 0.3)',
          textColor: isDark ? '#FF2D55' : '#D70015',
          glowColor: '#FF2D55',
        };
      case 'carbs':
        return {
          backgroundColor: isDark ? 'rgba(255, 149, 0, 0.2)' : 'rgba(255, 149, 0, 0.15)',
          borderColor: isDark ? 'rgba(255, 149, 0, 0.4)' : 'rgba(255, 149, 0, 0.3)',
          textColor: isDark ? '#FF9500' : '#CC7A00',
          glowColor: '#FF9500',
        };
      case 'fats':
        return {
          backgroundColor: isDark ? 'rgba(191, 90, 242, 0.2)' : 'rgba(191, 90, 242, 0.15)',
          borderColor: isDark ? 'rgba(191, 90, 242, 0.4)' : 'rgba(191, 90, 242, 0.3)',
          textColor: isDark ? '#BF5AF2' : '#9933CC',
          glowColor: '#BF5AF2',
        };
      case 'success':
        return {
          backgroundColor: isDark ? 'rgba(52, 199, 89, 0.2)' : 'rgba(52, 199, 89, 0.15)',
          borderColor: isDark ? 'rgba(52, 199, 89, 0.4)' : 'rgba(52, 199, 89, 0.3)',
          textColor: isDark ? '#34C759' : '#248A3D',
          glowColor: '#34C759',
        };
      case 'warning':
        return {
          backgroundColor: isDark ? 'rgba(255, 204, 0, 0.2)' : 'rgba(255, 204, 0, 0.15)',
          borderColor: isDark ? 'rgba(255, 204, 0, 0.4)' : 'rgba(255, 204, 0, 0.3)',
          textColor: isDark ? '#FFCC00' : '#B8860B',
          glowColor: '#FFCC00',
        };
      case 'error':
        return {
          backgroundColor: isDark ? 'rgba(255, 59, 48, 0.2)' : 'rgba(255, 59, 48, 0.15)',
          borderColor: isDark ? 'rgba(255, 59, 48, 0.4)' : 'rgba(255, 59, 48, 0.3)',
          textColor: isDark ? '#FF3B30' : '#D70015',
          glowColor: '#FF3B30',
        };
      default:
        return {
          backgroundColor: isDark ? 'rgba(142, 142, 147, 0.2)' : 'rgba(142, 142, 147, 0.15)',
          borderColor: isDark ? 'rgba(142, 142, 147, 0.4)' : 'rgba(142, 142, 147, 0.3)',
          textColor: isDark ? '#8E8E93' : '#636366',
          glowColor: '#8E8E93',
        };
    }
  };

  const getSizeStyles = (size: string) => {
    switch (size) {
      case 'sm':
        return {
          height: 20,
          paddingHorizontal: 8,
          fontSize: 11,
          iconSize: 12,
          dotSize: 6,
        };
      case 'lg':
        return {
          height: 28,
          paddingHorizontal: 14,
          fontSize: 15,
          iconSize: 16,
          dotSize: 8,
        };
      default: // md
        return {
          height: 24,
          paddingHorizontal: 12,
          fontSize: 13,
          iconSize: 14,
          dotSize: 7,
        };
    }
  };

  const variantColors = getVariantColors(variant);
  const sizeStyles = getSizeStyles(size);

  // Enter animation
  useEffect(() => {
    scale.value = withSpring(1, {
      damping: 20,
      stiffness: 300,
    });
    opacity.value = withTiming(1, { duration: 200 });
  }, []);

  // Pulse animation
  useEffect(() => {
    if (pulsing) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 1000 }),
          withTiming(1, { duration: 1000 })
        ),
        -1,
        false
      );
    } else {
      pulseScale.value = withTiming(1, { duration: 200 });
    }
  }, [pulsing]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value * pulseScale.value * removeScale.value },
      ],
      opacity: opacity.value,
    };
  });

  const handleRemove = () => {
    removeScale.value = withSequence(
      withTiming(0.8, { duration: 150 }),
      withTiming(0, { duration: 150 })
    );
    opacity.value = withTiming(0, { duration: 300 });

    setTimeout(() => {
      onRemove?.();
    }, 300);

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePress = () => {
    if (onPress) {
      scale.value = withSequence(
        withTiming(0.95, { duration: 100 }),
        withTiming(1, { duration: 100 })
      );

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const BadgeContent = (
    <AnimatedBlurView
      intensity={20}
      tint={isDark ? 'dark' : 'light'}
      style={{
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: sizeStyles.height,
        borderRadius: 999,
        paddingHorizontal: sizeStyles.paddingHorizontal,
        borderWidth: 0.5,
        borderColor: variantColors.borderColor,
        backgroundColor: variantColors.backgroundColor,
        overflow: 'hidden',
      }}
    >
      {/* Inner glow */}
      <LinearGradient
        colors={[
          `${variantColors.glowColor}15`,
          `${variantColors.glowColor}05`,
        ]}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '60%',
          borderRadius: 999,
        }}
      />

      {/* Pulsing dot indicator */}
      {showDot && (
        <Animated.View
          style={[
            {
              width: sizeStyles.dotSize,
              height: sizeStyles.dotSize,
              borderRadius: sizeStyles.dotSize / 2,
              backgroundColor: variantColors.glowColor,
              marginRight: 6,
            },
            useAnimatedStyle(() => ({
              opacity: pulsing
                ? interpolate(pulseScale.value, [1, 1.05, 1], [0.7, 1, 0.7])
                : 1,
            })),
          ]}
        />
      )}

      {/* Icon */}
      {icon && (
        <Ionicons
          name={icon}
          size={sizeStyles.iconSize}
          color={variantColors.textColor}
          style={{ marginRight: label ? 4 : 0 }}
        />
      )}

      {/* Label */}
      {label && (
        <Text
          style={[
            {
              fontSize: sizeStyles.fontSize,
              fontWeight: '600',
              color: variantColors.textColor,
              textShadowColor: isDark
                ? 'rgba(0, 0, 0, 0.3)'
                : 'rgba(255, 255, 255, 0.3)',
              textShadowOffset: { width: 0, height: 0.5 },
              textShadowRadius: 1,
            },
            textStyle,
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
      )}

      {/* Count bubble */}
      {count !== undefined && count > 0 && (
        <View
          style={{
            position: 'absolute',
            top: -6,
            right: -6,
            minWidth: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: variantColors.glowColor,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 4,
            shadowColor: variantColors.glowColor,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 4,
          }}
        >
          <BlurView
            intensity={10}
            tint={isDark ? 'dark' : 'light'}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: 8,
            }}
          />
          <Text
            style={{
              fontSize: 10,
              fontWeight: '700',
              color: '#FFFFFF',
              textAlign: 'center',
            }}
          >
            {count > 99 ? '99+' : count.toString()}
          </Text>
        </View>
      )}

      {/* Remove button */}
      {removable && (
        <TouchableOpacity
          onPress={handleRemove}
          style={{
            width: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: isDark
              ? 'rgba(255, 255, 255, 0.2)'
              : 'rgba(0, 0, 0, 0.1)',
            justifyContent: 'center',
            alignItems: 'center',
            marginLeft: 6,
          }}
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
          activeOpacity={0.7}
        >
          <BlurView
            intensity={10}
            tint={isDark ? 'dark' : 'light'}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: 8,
            }}
          />
          <Ionicons
            name="close"
            size={10}
            color={isDark ? '#FFFFFF' : '#000000'}
          />
        </TouchableOpacity>
      )}
    </AnimatedBlurView>
  );

  if (onPress && !removable) {
    return (
      <AnimatedTouchableOpacity
        style={[animatedStyle, style]}
        onPress={handlePress}
        activeOpacity={1}
      >
        {BadgeContent}
      </AnimatedTouchableOpacity>
    );
  }

  return (
    <Animated.View style={[animatedStyle, style]}>
      {BadgeContent}
    </Animated.View>
  );
};

export default GlassBadge;