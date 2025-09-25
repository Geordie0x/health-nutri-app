import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Image,
  Pressable,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  interpolate,
  FadeInUp,
  FadeIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  GlassCard,
  GlassButton,
  ErrorState,
  EmptyState,
  CounterAnimation,
  ProgressRing,
  ConfettiAnimation,
} from '@/components/ui';
import { DashboardSkeleton } from '@/components/skeletons';
import { useAuth } from '@/contexts/AuthContext';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useDashboard } from '@/hooks/useDashboard';

const DashboardScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { profile } = useUserProfile();

  // Dashboard data and actions
  const {
    dailySummary,
    meals,
    userTargets,
    streak,
    loading,
    refreshing,
    error,
    refresh,
    logWater,
    deleteMealItem,
    clearError,
    caloriesPercentage,
    proteinPercentage,
    carbsPercentage,
    fatsPercentage,
    waterPercentage,
    isGoalReached,
  } = useDashboard();

  const [showConfetti, setShowConfetti] = useState(false);
  const [previousGoalReached, setPreviousGoalReached] = useState(false);

  // Animation values
  const pulseScale = useSharedValue(1);
  const scrollY = useSharedValue(0);

  // Trigger confetti when goal is reached
  useEffect(() => {
    if (isGoalReached && !previousGoalReached) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
    }
    setPreviousGoalReached(isGoalReached);
  }, [isGoalReached, previousGoalReached]);

  useEffect(() => {
    // Pulsing animation for Log Food button
    pulseScale.value = withRepeat(
      withSequence(
        withSpring(1.02, { duration: 1000 }),
        withSpring(1, { duration: 1000 })
      ),
      -1,
      true
    );
  }, []);

  // Utility functions
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getCurrentDate = () => {
    const today = new Date();
    return today.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  const getCalorieRingColor = (percentage: number) => {
    if (percentage >= 80) return ['#10B981', '#059669']; // Green
    if (percentage >= 50) return ['#3B82F6', '#1D4ED8']; // Blue
    if (percentage >= 30) return ['#F59E0B', '#D97706']; // Yellow
    return ['#9CA3AF', '#6B7280']; // Gray
  };

  const getMacroBarColor = (type: 'protein' | 'carbs' | 'fats') => {
    switch (type) {
      case 'protein':
        return ['#F43F5E', '#E11D48']; // Rose
      case 'carbs':
        return ['#F59E0B', '#D97706']; // Amber
      case 'fats':
        return ['#8B5CF6', '#7C3AED']; // Purple
    }
  };

  const getMealDisplayName = (type: string): string => {
    switch (type) {
      case 'breakfast': return 'Breakfast';
      case 'lunch': return 'Lunch';
      case 'dinner': return 'Dinner';
      case 'snacks': return 'Snacks';
      default: return type;
    }
  };

  const getMealTime = (type: string): string => {
    switch (type) {
      case 'breakfast': return '8:30 AM';
      case 'lunch': return '12:45 PM';
      case 'dinner': return '7:00 PM';
      case 'snacks': return 'Throughout day';
      default: return '';
    }
  };

  // Event handlers
  const handleLogFood = () => {
    Alert.alert('Log Food', 'Camera functionality would open here');
  };

  const handleAddExercise = () => {
    Alert.alert('Add Exercise', 'Exercise logging would open here');
  };

  const handleDeleteMealItem = (mealType: keyof typeof meals, itemId: string) => {
    Alert.alert(
      'Delete Item',
      'Are you sure you want to remove this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMealItem(mealType, itemId),
        },
      ]
    );
  };

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const headerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(scrollY.value, [0, 100], [0, -20], 'clamp'),
      },
    ],
    opacity: interpolate(scrollY.value, [0, 100], [1, 0.8], 'clamp'),
  }));

  // Show loading skeleton
  if (loading && !dailySummary) {
    return <DashboardSkeleton />;
  }

  // Show error state
  if (error && !dailySummary) {
    return (
      <View className="flex-1 justify-center px-6">
        <LinearGradient
          colors={['#F8FAFC', '#F1F5F9', '#E2E8F0']}
          className="absolute inset-0"
        />
        <ErrorState
          title="Unable to load dashboard"
          message={error}
          onRetry={() => {
            clearError();
            refresh();
          }}
        />
      </View>
    );
  }

  const ringColors = getCalorieRingColor(caloriesPercentage);

  return (
    <View className="flex-1">
      {/* Confetti Animation */}
      <ConfettiAnimation trigger={showConfetti} />

      {/* Gradient Background */}
      <LinearGradient
        colors={['#F8FAFC', '#F1F5F9', '#E2E8F0']}
        className="absolute inset-0"
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + 20,
          paddingBottom: insets.bottom + 100,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        }
        onScroll={(event) => {
          scrollY.value = event.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
      >
        {/* Header Section */}
        <Animated.View style={headerStyle} className="mb-8">
          <View className="flex-row justify-between items-start">
            <View className="flex-1">
              <Text className="text-2xl font-bold text-gray-900 mb-1">
                {getGreeting()}, {profile?.display_name || user?.email?.split('@')[0] || 'there'}!
              </Text>
              <Text className="text-base text-gray-600 mb-3">
                {getCurrentDate()}
              </Text>
              <View className="flex-row items-center">
                <Text className="text-lg text-orange-500 mr-1">🔥</Text>
                <Text className="text-base font-semibold text-gray-700">
                  {streak} day streak
                </Text>
              </View>
            </View>
            <TouchableOpacity className="w-12 h-12 rounded-full overflow-hidden">
              {profile?.avatar_url ? (
                <Image
                  source={{ uri: profile.avatar_url }}
                  className="w-full h-full"
                />
              ) : (
                <View className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 items-center justify-center">
                  <Ionicons name="person" size={24} color="white" />
                </View>
              )}
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Daily Summary Card */}
        <Animated.View entering={FadeInUp.delay(100).springify()}>
          <GlassCard className="mb-6">
            <GlassCard.Body className="items-center py-8">
              <ProgressRing
                size={192}
                strokeWidth={8}
                progress={caloriesPercentage}
                colors={ringColors}
                duration={1200}
              >
                <View className="items-center">
                  <CounterAnimation
                    value={dailySummary?.calories || 0}
                    className="text-3xl font-bold text-gray-900 mb-1"
                    duration={1000}
                  />
                  <Text className="text-lg text-gray-600 mb-2">
                    / {userTargets?.calories?.toLocaleString() || 0} cal
                  </Text>
                  <Text className="text-base font-semibold" style={{ color: ringColors[0] }}>
                    {caloriesPercentage}% of daily goal
                  </Text>
                </View>
              </ProgressRing>
            </GlassCard.Body>
          </GlassCard>
        </Animated.View>

        {/* Macros Breakdown Card */}
        <Animated.View entering={FadeInUp.delay(200).springify()}>
          <GlassCard className="mb-6">
            <GlassCard.Header>
              <Text className="text-lg font-semibold text-gray-900">Macronutrients</Text>
            </GlassCard.Header>
            <GlassCard.Body>
              {/* Protein */}
              <View className="mb-4">
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="text-base font-medium text-gray-700">Protein</Text>
                  <Text className="text-sm text-gray-600">
                    {dailySummary?.protein?.toFixed(1) || 0}g / {userTargets?.protein || 0}g
                  </Text>
                </View>
                <View className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <LinearGradient
                    colors={getMacroBarColor('protein')}
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(proteinPercentage, 100)}%` }}
                  />
                </View>
                <Text className="text-xs text-gray-500 mt-1">
                  {proteinPercentage}%
                </Text>
              </View>

              {/* Carbs */}
              <View className="mb-4">
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="text-base font-medium text-gray-700">Carbs</Text>
                  <Text className="text-sm text-gray-600">
                    {dailySummary?.carbs?.toFixed(1) || 0}g / {userTargets?.carbs || 0}g
                  </Text>
                </View>
                <View className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <LinearGradient
                    colors={getMacroBarColor('carbs')}
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(carbsPercentage, 100)}%` }}
                  />
                </View>
                <Text className="text-xs text-gray-500 mt-1">
                  {carbsPercentage}%
                </Text>
              </View>

              {/* Fats */}
              <View className="mb-0">
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="text-base font-medium text-gray-700">Fats</Text>
                  <Text className="text-sm text-gray-600">
                    {dailySummary?.fats?.toFixed(1) || 0}g / {userTargets?.fats || 0}g
                  </Text>
                </View>
                <View className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <LinearGradient
                    colors={getMacroBarColor('fats')}
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(fatsPercentage, 100)}%` }}
                  />
                </View>
                <Text className="text-xs text-gray-500 mt-1">
                  {fatsPercentage}%
                </Text>
              </View>
            </GlassCard.Body>
          </GlassCard>
        </Animated.View>

        {/* Water Intake Card */}
        <Animated.View entering={FadeInUp.delay(300).springify()}>
          <GlassCard className="mb-6">
            <GlassCard.Header>
              <View className="flex-row justify-between items-center">
                <Text className="text-lg font-semibold text-gray-900">Water Intake</Text>
                <Text className="text-sm text-gray-600">
                  {dailySummary?.water || 0} / {userTargets?.water || 8} glasses
                </Text>
              </View>
            </GlassCard.Header>
            <GlassCard.Body>
              <View className="flex-row justify-between items-center mb-4">
                {Array.from({ length: userTargets?.water || 8 }, (_, index) => (
                  <View
                    key={index}
                    className={`w-8 h-10 rounded-lg ${
                      index < (dailySummary?.water || 0)
                        ? 'bg-blue-400'
                        : 'bg-gray-200'
                    } items-center justify-center`}
                  >
                    <Ionicons
                      name="water"
                      size={16}
                      color={index < (dailySummary?.water || 0) ? 'white' : '#9CA3AF'}
                    />
                  </View>
                ))}
              </View>
              <GlassButton
                variant="secondary"
                size="sm"
                onPress={() => logWater(1)}
                disabled={waterPercentage >= 100}
              >
                <Ionicons name="add" size={16} color="#3B82F6" />
                <Text className="text-blue-600 font-medium ml-2">
                  {waterPercentage >= 100 ? 'Goal Reached!' : 'Log Glass'}
                </Text>
              </GlassButton>
            </GlassCard.Body>
          </GlassCard>
        </Animated.View>

        {/* Quick Actions Row */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</Text>
          <View className="flex-row space-x-3">
            <Animated.View style={[pulseStyle, { flex: 2 }]}>
              <GlassButton variant="primary" size="lg" onPress={handleLogFood} className="h-16">
                <Ionicons name="camera" size={24} color="white" />
                <Text className="text-white font-semibold text-base ml-2">Log Food</Text>
              </GlassButton>
            </Animated.View>
            <View className="flex-1">
              <GlassButton variant="secondary" size="lg" onPress={handleAddExercise} className="h-16">
                <Ionicons name="fitness" size={20} color="#3B82F6" />
                <Text className="text-blue-600 font-medium text-sm ml-1">Exercise</Text>
              </GlassButton>
            </View>
          </View>
        </View>

        {/* Meal Timeline Section */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Today's Meals</Text>
          {Object.entries(meals).map(([mealType, mealItems], index) => (
            <Animated.View
              key={mealType}
              entering={FadeInUp.delay(500 + index * 100).springify()}
            >
              <GlassCard className="mb-4">
                <GlassCard.Header>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-base font-semibold text-gray-900">
                      {getMealDisplayName(mealType)}
                    </Text>
                    <Text className="text-sm text-gray-500">
                      {getMealTime(mealType)}
                    </Text>
                  </View>
                </GlassCard.Header>
                <GlassCard.Body>
                  {mealItems.length === 0 ? (
                    <EmptyState
                      illustration="food"
                      title={`No ${getMealDisplayName(mealType).toLowerCase()} logged`}
                      message={`Add items to track your ${getMealDisplayName(mealType).toLowerCase()} nutrition.`}
                      actionText={`Add ${getMealDisplayName(mealType)}`}
                      onAction={() => Alert.alert('Add Food', `Add ${getMealDisplayName(mealType)} functionality would open here`)}
                      className="py-4"
                    />
                  ) : (
                    <View>
                      {mealItems.map((item) => (
                        <Pressable
                          key={item.id}
                          onLongPress={() => handleDeleteMealItem(mealType as keyof typeof meals, item.id)}
                          className="flex-row justify-between items-center py-3 border-b border-gray-100 last:border-b-0"
                        >
                          <View className="flex-1">
                            <Text className="text-base font-medium text-gray-900 mb-1">
                              {item.name}
                            </Text>
                            <Text className="text-sm text-gray-500">{item.portion}</Text>
                          </View>
                          <Text className="text-sm font-semibold text-gray-700">
                            {item.calories} cal
                          </Text>
                        </Pressable>
                      ))}
                      <TouchableOpacity className="flex-row items-center justify-center py-3 mt-2">
                        <Ionicons name="add" size={16} color="#3B82F6" />
                        <Text className="text-blue-600 font-medium ml-2">Add item</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </GlassCard.Body>
              </GlassCard>
            </Animated.View>
          ))}
        </View>

        {/* Insights Card */}
        <GlassCard>
          <GlassCard.Header>
            <Text className="text-lg font-semibold text-gray-900">Weekly Progress</Text>
          </GlassCard.Header>
          <GlassCard.Body>
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Ionicons name="trending-up" size={20} color="#10B981" />
                <Text className="text-green-600 font-semibold ml-2">+2.3%</Text>
              </View>
              <Text className="text-sm text-gray-600">vs last week</Text>
            </View>
            <Text className="text-base text-gray-700 mb-4">
              Great progress! You're staying consistent with your nutrition goals.
            </Text>
            <TouchableOpacity>
              <Text className="text-blue-600 font-medium">View detailed insights →</Text>
            </TouchableOpacity>
          </GlassCard.Body>
        </GlassCard>
      </ScrollView>
    </View>
  );
};

export default DashboardScreen;