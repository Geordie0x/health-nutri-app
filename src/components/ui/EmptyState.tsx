import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './GlassCard';
import { GlassButton } from './GlassButton';

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  actionText?: string;
  onAction?: () => void;
  illustration?: 'food' | 'water' | 'exercise' | 'goals' | 'generic';
  className?: string;
}

const getIllustrationConfig = (type: EmptyStateProps['illustration']) => {
  switch (type) {
    case 'food':
      return {
        icon: 'restaurant-outline' as const,
        title: 'No meals logged yet',
        message: 'Start tracking your nutrition by logging your first meal.',
        actionText: 'Log Food',
        bgColor: 'bg-orange-100',
        iconColor: '#F97316',
      };
    case 'water':
      return {
        icon: 'water-outline' as const,
        title: 'Stay hydrated',
        message: 'Track your daily water intake to meet your hydration goals.',
        actionText: 'Log Water',
        bgColor: 'bg-blue-100',
        iconColor: '#3B82F6',
      };
    case 'exercise':
      return {
        icon: 'fitness-outline' as const,
        title: 'No workouts logged',
        message: 'Add your exercises to track your fitness progress.',
        actionText: 'Add Exercise',
        bgColor: 'bg-green-100',
        iconColor: '#10B981',
      };
    case 'goals':
      return {
        icon: 'trophy-outline' as const,
        title: 'Set your goals',
        message: 'Define your health and fitness goals to get personalized recommendations.',
        actionText: 'Set Goals',
        bgColor: 'bg-purple-100',
        iconColor: '#8B5CF6',
      };
    default:
      return {
        icon: 'documents-outline' as const,
        title: 'No data available',
        message: 'There\'s nothing here yet. Start by adding some data.',
        actionText: 'Get Started',
        bgColor: 'bg-gray-100',
        iconColor: '#6B7280',
      };
  }
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  icon,
  actionText,
  onAction,
  illustration = 'generic',
  className = '',
}) => {
  const config = getIllustrationConfig(illustration);

  return (
    <GlassCard className={`items-center py-8 ${className}`}>
      <GlassCard.Body className="items-center">
        <View className={`w-20 h-20 ${config.bgColor} rounded-full items-center justify-center mb-6`}>
          <Ionicons
            name={icon || config.icon}
            size={36}
            color={config.iconColor}
          />
        </View>

        <Text className="text-xl font-semibold text-gray-900 mb-3 text-center">
          {title || config.title}
        </Text>

        <Text className="text-base text-gray-600 text-center mb-8 px-6 leading-relaxed">
          {message || config.message}
        </Text>

        {onAction && (
          <GlassButton
            variant="primary"
            onPress={onAction}
            className="px-8"
          >
            <Ionicons name="add" size={16} color="white" />
            <Text className="text-white font-semibold ml-2">
              {actionText || config.actionText}
            </Text>
          </GlassButton>
        )}
      </GlassCard.Body>
    </GlassCard>
  );
};

export default EmptyState;