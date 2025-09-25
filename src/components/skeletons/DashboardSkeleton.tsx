import React, { useEffect } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AnimatedView = Animated.createAnimatedComponent(View);

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  className?: string;
}

const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  className = '',
}) => {
  const shimmerValue = useSharedValue(0);

  useEffect(() => {
    shimmerValue.value = withRepeat(
      withTiming(1, { duration: 1500 }),
      -1,
      true
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => {
    const translateX = interpolate(shimmerValue.value, [0, 1], [-200, 200]);

    return {
      transform: [{ translateX }],
    };
  });

  return (
    <View
      className={`bg-gray-200 overflow-hidden ${className}`}
      style={{ width, height, borderRadius }}
    >
      <AnimatedView
        style={[
          {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '200%',
          },
          shimmerStyle,
        ]}
      >
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.6)', 'transparent']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{ flex: 1 }}
        />
      </AnimatedView>
    </View>
  );
};

const SkeletonCard: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <View className={`bg-white/20 backdrop-blur-xl rounded-3xl p-6 mb-6 ${className}`}>
    {children}
  </View>
);

const DashboardSkeleton: React.FC = () => {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1">
      {/* Gradient Background */}
      <LinearGradient
        colors={['#F8FAFC', '#F1F5F9', '#E2E8F0']}
        className="absolute inset-0"
      />

      <View
        style={{
          paddingTop: insets.top + 20,
          paddingBottom: insets.bottom + 100,
          paddingHorizontal: 20,
        }}
      >
        {/* Header Skeleton */}
        <View className="mb-8">
          <View className="flex-row justify-between items-start">
            <View className="flex-1">
              {/* Greeting */}
              <Skeleton width="60%" height={28} className="mb-2" />
              {/* Date */}
              <Skeleton width="40%" height={16} className="mb-3" />
              {/* Streak */}
              <View className="flex-row items-center">
                <Skeleton width={20} height={20} borderRadius={10} className="mr-2" />
                <Skeleton width="30%" height={16} />
              </View>
            </View>
            {/* Avatar */}
            <Skeleton width={48} height={48} borderRadius={24} />
          </View>
        </View>

        {/* Daily Summary Card Skeleton */}
        <SkeletonCard>
          <View className="items-center py-8">
            {/* Circular Progress Ring */}
            <View className="w-48 h-48 items-center justify-center mb-4">
              <Skeleton width={192} height={192} borderRadius={96} />
              {/* Center Content */}
              <View className="absolute items-center">
                <Skeleton width={120} height={32} className="mb-2" />
                <Skeleton width={100} height={20} className="mb-2" />
                <Skeleton width={80} height={16} />
              </View>
            </View>
          </View>
        </SkeletonCard>

        {/* Macros Breakdown Card Skeleton */}
        <SkeletonCard>
          {/* Header */}
          <Skeleton width="40%" height={20} className="mb-4" />

          {/* Protein Bar */}
          <View className="mb-4">
            <View className="flex-row justify-between mb-2">
              <Skeleton width="20%" height={16} />
              <Skeleton width="25%" height={14} />
            </View>
            <Skeleton width="100%" height={12} borderRadius={6} className="mb-1" />
            <Skeleton width="15%" height={12} />
          </View>

          {/* Carbs Bar */}
          <View className="mb-4">
            <View className="flex-row justify-between mb-2">
              <Skeleton width="15%" height={16} />
              <Skeleton width="25%" height={14} />
            </View>
            <Skeleton width="100%" height={12} borderRadius={6} className="mb-1" />
            <Skeleton width="15%" height={12} />
          </View>

          {/* Fats Bar */}
          <View>
            <View className="flex-row justify-between mb-2">
              <Skeleton width="12%" height={16} />
              <Skeleton width="25%" height={14} />
            </View>
            <Skeleton width="100%" height={12} borderRadius={6} className="mb-1" />
            <Skeleton width="15%" height={12} />
          </View>
        </SkeletonCard>

        {/* Water Intake Card Skeleton */}
        <SkeletonCard>
          {/* Header */}
          <View className="flex-row justify-between items-center mb-4">
            <Skeleton width="35%" height={20} />
            <Skeleton width="25%" height={14} />
          </View>

          {/* Water Glasses */}
          <View className="flex-row justify-between mb-4">
            {Array.from({ length: 8 }, (_, index) => (
              <Skeleton key={index} width={32} height={40} borderRadius={8} />
            ))}
          </View>

          {/* Button */}
          <Skeleton width="100%" height={40} borderRadius={20} />
        </SkeletonCard>

        {/* Quick Actions Row Skeleton */}
        <View className="mb-6">
          <Skeleton width="35%" height={20} className="mb-4" />
          <View className="flex-row space-x-3">
            <View className="flex-2">
              <Skeleton width="100%" height={64} borderRadius={20} />
            </View>
            <View className="flex-1">
              <Skeleton width="100%" height={64} borderRadius={20} />
            </View>
          </View>
        </View>

        {/* Meal Timeline Skeleton */}
        <View className="mb-6">
          <Skeleton width="40%" height={20} className="mb-4" />

          {/* Meal Cards */}
          {Array.from({ length: 4 }, (_, index) => (
            <SkeletonCard key={index} className="mb-4">
              {/* Meal Header */}
              <View className="flex-row justify-between items-center mb-4">
                <Skeleton width="25%" height={16} />
                <Skeleton width="20%" height={14} />
              </View>

              {/* Meal Items or Add Button */}
              {index % 2 === 0 ? (
                // Empty meal
                <View className="py-4 items-center">
                  <Skeleton width={24} height={24} borderRadius={12} className="mb-2" />
                  <Skeleton width="40%" height={16} />
                </View>
              ) : (
                // Meal with items
                <View>
                  {Array.from({ length: 2 }, (_, itemIndex) => (
                    <View key={itemIndex} className="flex-row justify-between items-center py-3">
                      <View className="flex-1">
                        <Skeleton width="70%" height={16} className="mb-1" />
                        <Skeleton width="40%" height={14} />
                      </View>
                      <Skeleton width="20%" height={14} />
                    </View>
                  ))}
                  <View className="flex-row items-center justify-center py-3 mt-2">
                    <Skeleton width={16} height={16} borderRadius={8} className="mr-2" />
                    <Skeleton width="25%" height={16} />
                  </View>
                </View>
              )}
            </SkeletonCard>
          ))}
        </View>

        {/* Insights Card Skeleton */}
        <SkeletonCard>
          <Skeleton width="45%" height={20} className="mb-4" />

          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <Skeleton width={20} height={20} borderRadius={10} className="mr-2" />
              <Skeleton width="20%" height={16} />
            </View>
            <Skeleton width="25%" height={14} />
          </View>

          <Skeleton width="100%" height={16} className="mb-2" />
          <Skeleton width="80%" height={16} className="mb-4" />

          <Skeleton width="50%" height={16} />
        </SkeletonCard>
      </View>
    </View>
  );
};

export default DashboardSkeleton;