import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { TrendingDown, Scale, Dumbbell, Zap } from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  interpolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { Goal, GoalOption } from '../../types/onboarding';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);
const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

const { width } = Dimensions.get('window');
const cardWidth = (width - 60) / 2; // 20px padding + 20px gap

const goalOptions: GoalOption[] = [
  {
    id: 'lose_weight',
    label: 'Lose Weight',
    description: 'Reach your ideal weight',
    icon: 'TrendingDown',
  },
  {
    id: 'stay_healthy',
    label: 'Stay Healthy',
    description: 'Maintain your wellness',
    icon: 'Scale',
  },
  {
    id: 'build_muscle',
    label: 'Build Muscle',
    description: 'Gain strength and size',
    icon: 'Dumbbell',
  },
  {
    id: 'more_energy',
    label: 'More Energy',
    description: 'Feel vibrant daily',
    icon: 'Zap',
  },
];

interface GoalCardProps {
  option: GoalOption;
  isSelected: boolean;
  onPress: (goal: Goal) => void;
}

const GoalCard: React.FC<GoalCardProps> = ({ option, isSelected, onPress }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const scale = useSharedValue(1);
  const pressed = useSharedValue(0);

  const handlePressIn = () => {
    scale.value = withSpring(1.02, { damping: 15, stiffness: 300 });
    pressed.value = withSpring(1, { damping: 20, stiffness: 400 });

    if (!isSelected) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    pressed.value = withSpring(0, { damping: 20, stiffness: 400 });
  };

  const handlePress = () => {
    onPress(option.id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const animatedCardStyle = useAnimatedStyle(() => {
    const brightness = interpolate(pressed.value, [0, 1], [1, 0.95]);

    return {
      transform: [{ scale: scale.value }],
      filter: `brightness(${brightness})`,
    };
  });

  const animatedBackgroundStyle = useAnimatedStyle(() => {
    const backgroundOpacity = isSelected ? 0.25 : 0.15;
    const borderOpacity = isSelected ? 0.6 : 0.2;

    return {
      backgroundColor: isSelected
        ? `rgba(0, 122, 255, ${backgroundOpacity})`
        : `rgba(255, 255, 255, ${backgroundOpacity})`,
      borderColor: isSelected
        ? `rgba(0, 122, 255, ${borderOpacity})`
        : `rgba(255, 255, 255, ${borderOpacity})`,
    };
  });

  const animatedGlowStyle = useAnimatedStyle(() => {
    return {
      shadowOpacity: isSelected ? 0.3 : 0.1,
      shadowColor: isSelected ? '#007AFF' : '#FFFFFF',
    };
  });

  const getIcon = (iconName: string) => {
    const iconSize = 32;
    const iconColor = isSelected ? '#007AFF' : (isDark ? '#FFFFFF' : '#000000');

    switch (iconName) {
      case 'TrendingDown':
        return <TrendingDown size={iconSize} color={iconColor} />;
      case 'Scale':
        return <Scale size={iconSize} color={iconColor} />;
      case 'Dumbbell':
        return <Dumbbell size={iconSize} color={iconColor} />;
      case 'Zap':
        return <Zap size={iconSize} color={iconColor} />;
      default:
        return <TrendingDown size={iconSize} color={iconColor} />;
    }
  };

  const textColor = isDark ? '#FFFFFF' : '#000000';
  const secondaryTextColor = isDark ? '#E5E5E7' : '#6B7280';

  return (
    <AnimatedTouchableOpacity
      style={[styles.cardContainer, animatedCardStyle, animatedGlowStyle]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      activeOpacity={1}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`${option.label}. ${option.description}`}
      accessibilityState={{ selected: isSelected }}
    >
      <AnimatedBlurView
        intensity={20}
        tint={isDark ? 'dark' : 'light'}
        style={[styles.card, animatedBackgroundStyle]}
      >
        {/* Selection Badge */}
        {isSelected && (
          <View style={styles.selectionBadge}>
            <BlurView
              intensity={15}
              tint={isDark ? 'dark' : 'light'}
              style={styles.badgeBlur}
            >
              <Ionicons
                name="checkmark"
                size={16}
                color="#007AFF"
                accessibilityLabel="Selected"
              />
            </BlurView>
          </View>
        )}

        {/* Icon Container */}
        <View style={styles.iconContainer}>
          <BlurView
            intensity={10}
            tint={isDark ? 'dark' : 'light'}
            style={[
              styles.iconBlur,
              {
                backgroundColor: isSelected
                  ? 'rgba(0, 122, 255, 0.2)'
                  : 'rgba(255, 255, 255, 0.1)',
              },
            ]}
          >
            {getIcon(option.icon)}
          </BlurView>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text
            style={[
              styles.label,
              {
                color: isSelected ? '#007AFF' : textColor,
                fontWeight: isSelected ? '700' : '600',
              },
            ]}
          >
            {option.label}
          </Text>
          <Text
            style={[
              styles.description,
              {
                color: secondaryTextColor,
              },
            ]}
          >
            {option.description}
          </Text>
        </View>
      </AnimatedBlurView>
    </AnimatedTouchableOpacity>
  );
};

export const GoalSelectionStep: React.FC = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { goal, setGoal } = useOnboardingStore();

  const textColor = isDark ? '#FFFFFF' : '#FFFFFF';
  const secondaryTextColor = isDark ? '#E5E5E7' : 'rgba(255, 255, 255, 0.8)';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: textColor }]}>
          What brings you here?
        </Text>
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          Choose your main goal
        </Text>
      </View>

      {/* Goal Grid */}
      <View style={styles.goalGrid}>
        {goalOptions.map((option, index) => (
          <GoalCard
            key={option.id}
            option={option}
            isSelected={goal === option.id}
            onPress={setGoal}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 32,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 17,
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: 24,
  },
  goalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 20,
  },
  cardContainer: {
    width: cardWidth,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 20,
    elevation: 10,
  },
  card: {
    minHeight: 140,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  selectionBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    overflow: 'hidden',
  },
  badgeBlur: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 122, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.3)',
  },
  iconContainer: {
    marginBottom: 16,
  },
  iconBlur: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  content: {
    alignItems: 'center',
  },
  label: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 20,
  },
});