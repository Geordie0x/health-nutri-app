import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './GlassCard';
import { GlassButton } from './GlassButton';

interface ErrorStateProps {
  title?: string;
  message?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onRetry?: () => void;
  retryText?: string;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'Unable to load data. Please check your connection and try again.',
  icon = 'alert-circle-outline',
  onRetry,
  retryText = 'Try Again',
  className = '',
}) => {
  return (
    <GlassCard className={`items-center py-8 ${className}`}>
      <GlassCard.Body className="items-center">
        <View className="w-16 h-16 bg-red-100 rounded-full items-center justify-center mb-4">
          <Ionicons name={icon} size={32} color="#EF4444" />
        </View>

        <Text className="text-lg font-semibold text-gray-900 mb-2 text-center">
          {title}
        </Text>

        <Text className="text-base text-gray-600 text-center mb-6 px-4">
          {message}
        </Text>

        {onRetry && (
          <GlassButton variant="secondary" onPress={onRetry}>
            <Ionicons name="refresh" size={16} color="#3B82F6" />
            <Text className="text-blue-600 font-medium ml-2">{retryText}</Text>
          </GlassButton>
        )}
      </GlassCard.Body>
    </GlassCard>
  );
};

export default ErrorState;