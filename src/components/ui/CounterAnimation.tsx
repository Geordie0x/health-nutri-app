import React, { useEffect } from 'react';
import { Text, TextProps } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  useDerivedValue,
} from 'react-native-reanimated';

const AnimatedText = Animated.createAnimatedComponent(Text);

interface CounterAnimationProps extends Omit<TextProps, 'children'> {
  value: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  format?: (value: number) => string;
}

export const CounterAnimation: React.FC<CounterAnimationProps> = ({
  value,
  duration = 800,
  decimals = 0,
  prefix = '',
  suffix = '',
  format,
  ...textProps
}) => {
  const animatedValue = useSharedValue(0);

  useEffect(() => {
    animatedValue.value = withTiming(value, { duration });
  }, [value, duration]);

  const formatNumber = (num: number): string => {
    if (format) {
      return format(num);
    }

    if (decimals > 0) {
      return num.toFixed(decimals);
    }

    return Math.round(num).toLocaleString();
  };

  const animatedText = useDerivedValue(() => {
    return `${prefix}${formatNumber(animatedValue.value)}${suffix}`;
  });

  const animatedProps = useAnimatedProps(() => {
    return {
      text: animatedText.value,
    } as any;
  });

  return <AnimatedText {...textProps} animatedProps={animatedProps} />;
};

export default CounterAnimation;