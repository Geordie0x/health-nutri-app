import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { BlurView } from 'expo-blur';
import {
  Armchair,
  Walk,
  Activity,
  Flame,
} from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  interpolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { ActivityLevel, ActivityOption } from '../../types/onboarding';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);
const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

const activityOptions: ActivityOption[] = [
  {
    id: 'sedentary',
    label: 'Sedentary',
    description: 'Minimal exercise',
    frequency: '1-2 days/week',
    icon: 'Armchair',
  },
  {
    id: 'lightly_active',
    label: 'Lightly Active',
    description: 'Light activity',
    frequency: '3-4 days/week',
    icon: 'Walk',
  },
  {
    id: 'moderately_active',
    label: 'Moderately Active',
    description: 'Regular exercise',
    frequency: '5-6 days/week',
    icon: 'Activity',
  },
  {
    id: 'very_active',
    label: 'Very Active',
    description: 'Intense training',
    frequency: 'Daily',
    icon: 'Flame',
  },
];

interface ActivityCardProps {
  option: ActivityOption;
  isSelected: boolean;
  onPress: (level: ActivityLevel) => void;
}

const ActivityCard: React.FC<ActivityCardProps> = ({ option, isSelected, onPress }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const scale = useSharedValue(1);
  const pressed = useSharedValue(0);

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 300 });
    pressed.value = withSpring(1, { damping: 20, stiffness: 400 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
    const borderOpacity = isSelected ? 0.8 : 0.2;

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
      shadowOpacity: isSelected ? 0.2 : 0.05,
      shadowColor: isSelected ? '#007AFF' : '#FFFFFF',
    };
  });

  const radioScale = useSharedValue(isSelected ? 1 : 0);

  React.useEffect(() => {
    radioScale.value = withSpring(isSelected ? 1 : 0, {
      damping: 20,
      stiffness: 400,
    });
  }, [isSelected]);

  const animatedRadioStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: radioScale.value }],
      opacity: radioScale.value,
    };
  });

  const getIcon = (iconName: string) => {
    const iconSize = 24;
    const iconColor = isSelected ? '#007AFF' : (isDark ? '#FFFFFF' : '#000000');

    switch (iconName) {
      case 'Armchair':
        return <Armchair size={iconSize} color={iconColor} />;
      case 'Walk':
        return <Walk size={iconSize} color={iconColor} />;
      case 'Activity':
        return <Activity size={iconSize} color={iconColor} />;
      case 'Flame':
        return <Flame size={iconSize} color={iconColor} />;
      default:
        return <Activity size={iconSize} color={iconColor} />;
    }
  };

  const textColor = isDark ? '#FFFFFF' : '#000000';
  const secondaryTextColor = isDark ? '#E5E5E7' : '#6B7280';
  const tertiaryTextColor = isDark ? '#A1A1AA' : '#9CA3AF';

  return (
    <AnimatedTouchableOpacity
      style={[styles.cardContainer, animatedCardStyle, animatedGlowStyle]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      activeOpacity={1}
      accessible={true}
      accessibilityRole="radio"
      accessibilityLabel={`${option.label}. ${option.description}. ${option.frequency}`}
      accessibilityState={{ selected: isSelected }}
    >
      <AnimatedBlurView
        intensity={20}
        tint={isDark ? 'dark' : 'light'}
        style={[styles.card, animatedBackgroundStyle]}
      >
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
          <View style={styles.textContent}>
            <Text
              style={[
                styles.label,
                {
                  color: isSelected ? '#007AFF' : textColor,
                  fontWeight: isSelected ? '600' : '500',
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

          <Text
            style={[
              styles.frequency,
              {
                color: tertiaryTextColor,
              },
            ]}
          >
            {option.frequency}
          </Text>
        </View>

        {/* Radio Indicator */}
        <View style={styles.radioContainer}>
          <BlurView
            intensity={10}
            tint={isDark ? 'dark' : 'light'}
            style={[
              styles.radioOuter,
              {
                backgroundColor: isSelected
                  ? 'rgba(0, 122, 255, 0.2)'
                  : 'rgba(255, 255, 255, 0.1)',
                borderColor: isSelected
                  ? 'rgba(0, 122, 255, 0.6)'
                  : 'rgba(255, 255, 255, 0.3)',
              },
            ]}
          >
            <Animated.View
              style={[
                styles.radioInner,
                {
                  backgroundColor: '#007AFF',
                },
                animatedRadioStyle,
              ]}
            />
          </BlurView>
        </View>
      </AnimatedBlurView>
    </AnimatedTouchableOpacity>
  );
};

export const ActivityLevelStep: React.FC = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { activityLevel, setActivityLevel } = useOnboardingStore();

  const textColor = isDark ? '#FFFFFF' : '#FFFFFF';
  const secondaryTextColor = isDark ? '#E5E5E7' : 'rgba(255, 255, 255, 0.8)';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: textColor }]}>
          How active are you?
        </Text>
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          This helps us calculate your needs
        </Text>
      </View>

      {/* Activity Options */}
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.optionsContainer}
      >
        {activityOptions.map((option) => (
          <ActivityCard
            key={option.id}
            option={option}
            isSelected={activityLevel === option.id}
            onPress={setActivityLevel}
          />
        ))}
      </ScrollView>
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
  scrollContainer: {
    flex: 1,
  },
  optionsContainer: {
    gap: 16,
    paddingBottom: 20,
  },
  cardContainer: {
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 8,
  },
  card: {
    height: 80,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    marginRight: 16,
  },
  iconBlur: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textContent: {
    flex: 1,
  },
  label: {
    fontSize: 20,
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  description: {
    fontSize: 15,
    letterSpacing: -0.2,
  },
  frequency: {
    fontSize: 13,
    fontWeight: '500',
    marginRight: 16,
  },
  radioContainer: {
    marginLeft: 8,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});