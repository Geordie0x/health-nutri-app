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
import { Ionicons } from '@expo/vector-icons';
import {
  Leaf,
  Sprout,
  Droplet,
  Beef,
  Wheat,
  Moon,
  Star,
  Utensils,
} from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  interpolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { DietaryPreference, DietaryOption } from '../../types/onboarding';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);
const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

const dietaryOptions: DietaryOption[] = [
  {
    id: 'vegetarian',
    label: 'Vegetarian',
    icon: 'Leaf',
  },
  {
    id: 'vegan',
    label: 'Vegan',
    icon: 'Sprout',
  },
  {
    id: 'keto',
    label: 'Keto',
    icon: 'Droplet',
  },
  {
    id: 'paleo',
    label: 'Paleo',
    icon: 'Beef',
  },
  {
    id: 'gluten_free',
    label: 'Gluten-Free',
    icon: 'Wheat',
  },
  {
    id: 'halal',
    label: 'Halal',
    icon: 'Moon',
  },
  {
    id: 'kosher',
    label: 'Kosher',
    icon: 'Star',
  },
  {
    id: 'no_restrictions',
    label: 'No Restrictions',
    icon: 'Utensils',
  },
];

interface DietaryCardProps {
  option: DietaryOption;
  isSelected: boolean;
  onPress: (preference: DietaryPreference) => void;
}

const DietaryCard: React.FC<DietaryCardProps> = ({ option, isSelected, onPress }) => {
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

  const checkboxScale = useSharedValue(isSelected ? 1 : 0);

  React.useEffect(() => {
    checkboxScale.value = withSpring(isSelected ? 1 : 0, {
      damping: 20,
      stiffness: 400,
    });
  }, [isSelected]);

  const animatedCheckboxStyle = useAnimatedStyle(() => {
    const rotation = interpolate(checkboxScale.value, [0, 1], [0, 360]);
    const opacity = interpolate(checkboxScale.value, [0, 1], [0, 1]);

    return {
      transform: [
        { scale: checkboxScale.value },
        { rotate: `${rotation}deg` },
      ],
      opacity,
    };
  });

  const getIcon = (iconName: string) => {
    const iconSize = 20;
    const iconColor = isSelected ? '#007AFF' : (isDark ? '#FFFFFF' : '#000000');

    switch (iconName) {
      case 'Leaf':
        return <Leaf size={iconSize} color={iconColor} />;
      case 'Sprout':
        return <Sprout size={iconSize} color={iconColor} />;
      case 'Droplet':
        return <Droplet size={iconSize} color={iconColor} />;
      case 'Beef':
        return <Beef size={iconSize} color={iconColor} />;
      case 'Wheat':
        return <Wheat size={iconSize} color={iconColor} />;
      case 'Moon':
        return <Moon size={iconSize} color={iconColor} />;
      case 'Star':
        return <Star size={iconSize} color={iconColor} />;
      case 'Utensils':
        return <Utensils size={iconSize} color={iconColor} />;
      default:
        return <Leaf size={iconSize} color={iconColor} />;
    }
  };

  const textColor = isDark ? '#FFFFFF' : '#000000';

  return (
    <AnimatedTouchableOpacity
      style={[styles.cardContainer, animatedCardStyle]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      activeOpacity={1}
      accessible={true}
      accessibilityRole="checkbox"
      accessibilityLabel={option.label}
      accessibilityState={{ checked: isSelected }}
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

        {/* Label */}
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

        {/* Checkbox */}
        <View style={styles.checkboxContainer}>
          <BlurView
            intensity={10}
            tint={isDark ? 'dark' : 'light'}
            style={[
              styles.checkbox,
              {
                backgroundColor: isSelected
                  ? 'rgba(0, 122, 255, 0.3)'
                  : 'rgba(255, 255, 255, 0.1)',
                borderColor: isSelected
                  ? 'rgba(0, 122, 255, 0.6)'
                  : 'rgba(255, 255, 255, 0.3)',
              },
            ]}
          >
            <Animated.View style={animatedCheckboxStyle}>
              <Ionicons
                name="checkmark"
                size={14}
                color="#007AFF"
                accessibilityLabel="Checked"
              />
            </Animated.View>
          </BlurView>
        </View>
      </AnimatedBlurView>
    </AnimatedTouchableOpacity>
  );
};

export const DietaryPreferencesStep: React.FC = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { dietaryPreferences, toggleDietaryPreference } = useOnboardingStore();

  const textColor = isDark ? '#FFFFFF' : '#FFFFFF';
  const secondaryTextColor = isDark ? '#E5E5E7' : 'rgba(255, 255, 255, 0.8)';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: textColor }]}>
          Any food preferences?
        </Text>
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          Select all that apply (or skip)
        </Text>
      </View>

      {/* Dietary Options */}
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.optionsContainer}
      >
        {dietaryOptions.map((option) => (
          <DietaryCard
            key={option.id}
            option={option}
            isSelected={dietaryPreferences.includes(option.id)}
            onPress={toggleDietaryPreference}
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
    gap: 12,
    paddingBottom: 20,
  },
  cardContainer: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    shadowOpacity: 0.1,
    elevation: 6,
  },
  card: {
    height: 64,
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
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  label: {
    flex: 1,
    fontSize: 17,
    letterSpacing: -0.2,
  },
  checkboxContainer: {
    marginLeft: 16,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});