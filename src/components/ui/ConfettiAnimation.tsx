import React, { useEffect } from 'react';
import { View, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  runOnJS,
  Easing,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ConfettiPiece {
  id: number;
  color: string;
  size: number;
  startX: number;
  delay: number;
}

interface ConfettiAnimationProps {
  trigger: boolean;
  onComplete?: () => void;
  colors?: string[];
  pieceCount?: number;
  duration?: number;
}

const COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#45B7D1', // Blue
  '#96CEB4', // Green
  '#FFEAA7', // Yellow
  '#DDA0DD', // Plum
  '#FF8C42', // Orange
  '#B8860B', // Gold
];

const ConfettiPiece: React.FC<{ piece: ConfettiPiece; trigger: boolean; onComplete?: () => void }> = ({
  piece,
  trigger,
  onComplete,
}) => {
  const translateY = useSharedValue(-100);
  const translateX = useSharedValue(piece.startX);
  const rotation = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (trigger) {
      // Fall animation
      translateY.value = withDelay(
        piece.delay,
        withTiming(SCREEN_HEIGHT + 100, {
          duration: 3000,
          easing: Easing.out(Easing.quad),
        }, () => {
          if (piece.id === 0 && onComplete) {
            runOnJS(onComplete)();
          }
        })
      );

      // Horizontal drift
      translateX.value = withDelay(
        piece.delay,
        withTiming(piece.startX + (Math.random() - 0.5) * 200, {
          duration: 3000,
          easing: Easing.inOut(Easing.quad),
        })
      );

      // Rotation
      rotation.value = withDelay(
        piece.delay,
        withRepeat(
          withTiming(360 * (Math.random() > 0.5 ? 1 : -1), {
            duration: 1500,
            easing: Easing.linear,
          }),
          -1,
          false
        )
      );

      // Fade out at the end
      opacity.value = withDelay(
        piece.delay + 2500,
        withTiming(0, { duration: 500 })
      );

      // Scale animation
      scale.value = withDelay(
        piece.delay,
        withSequence(
          withTiming(1.2, { duration: 200 }),
          withTiming(0.8, { duration: 200 }),
          withTiming(1, { duration: 200 })
        )
      );
    } else {
      // Reset
      translateY.value = -100;
      translateX.value = piece.startX;
      rotation.value = 0;
      opacity.value = 1;
      scale.value = 1;
    }
  }, [trigger]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotation.value}deg` },
        { scale: scale.value },
      ],
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: piece.size,
          height: piece.size,
          backgroundColor: piece.color,
          borderRadius: piece.size / 2,
          top: 0,
          left: 0,
        },
        animatedStyle,
      ]}
    />
  );
};

export const ConfettiAnimation: React.FC<ConfettiAnimationProps> = ({
  trigger,
  onComplete,
  colors = COLORS,
  pieceCount = 30,
  duration = 3000,
}) => {
  const pieces: ConfettiPiece[] = React.useMemo(() => {
    return Array.from({ length: pieceCount }, (_, i) => ({
      id: i,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 8 + 4, // 4-12px
      startX: Math.random() * SCREEN_WIDTH,
      delay: Math.random() * 1000, // 0-1000ms delay
    }));
  }, [pieceCount, colors]);

  if (!trigger) {
    return null;
  }

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 1000,
      }}
    >
      {pieces.map((piece) => (
        <ConfettiPiece
          key={piece.id}
          piece={piece}
          trigger={trigger}
          onComplete={piece.id === 0 ? onComplete : undefined}
        />
      ))}
    </View>
  );
};

export default ConfettiAnimation;