'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getUserNutritionTargets } from '@/lib/nutrition-calculator';
import {
  TrendingUp,
  Target,
  Calendar,
  User,
  Settings,
  Plus,
  BarChart3,
  Apple,
  Award,
  Droplets,
  Coffee,
  Sun,
  Moon,
  Flame,
  Edit3,
  Check,
  X
} from 'lucide-react';

interface UserStats {
  todayCalories: number;
  goalCalories: number;
  streak: number;
  mealsLogged: number;
  water: number;
  waterGoal: number;
  protein: number;
  proteinGoal: number;
  carbs: number;
  carbsGoal: number;
  fats: number;
  fatsGoal: number;
}

export default function DashboardPage() {
  const [userStats, setUserStats] = useState<UserStats>({
    todayCalories: 1240,
    goalCalories: 2000,
    streak: 7,
    mealsLogged: 2,
    water: 5,
    waterGoal: 8,
    protein: 45,
    proteinGoal: 150,
    carbs: 120,
    carbsGoal: 200,
    fats: 35,
    fatsGoal: 70
  });

  // Load personalized nutrition targets on mount
  useEffect(() => {
    const targets = getUserNutritionTargets();
    setUserStats(prev => ({
      ...prev,
      goalCalories: targets.calories,
      proteinGoal: targets.protein,
      carbsGoal: targets.carbs,
      fatsGoal: targets.fats,
      waterGoal: targets.water
    }));
  }, []);

  const [isEditingWaterGoal, setIsEditingWaterGoal] = useState(false);
  const [tempWaterGoal, setTempWaterGoal] = useState(userStats.waterGoal);
  const [editingMeal, setEditingMeal] = useState<string | null>(null);
  const [tempCalories, setTempCalories] = useState<{ [key: string]: number }>({});

  const caloriesPercentage = Math.round((userStats.todayCalories / userStats.goalCalories) * 100);
  const waterPercentage = Math.round((userStats.water / userStats.waterGoal) * 100);
  const proteinPercentage = Math.round((userStats.protein / userStats.proteinGoal) * 100);
  const carbsPercentage = Math.round((userStats.carbs / userStats.carbsGoal) * 100);
  const fatsPercentage = Math.round((userStats.fats / userStats.fatsGoal) * 100);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  const addWater = () => {
    if (userStats.water < userStats.waterGoal) {
      setUserStats(prev => ({ ...prev, water: prev.water + 1 }));
    }
  };

  const handleEditWaterGoal = () => {
    setTempWaterGoal(userStats.waterGoal);
    setIsEditingWaterGoal(true);
  };

  const handleSaveWaterGoal = () => {
    if (tempWaterGoal >= 1 && tempWaterGoal <= 20) {
      setUserStats(prev => ({ ...prev, waterGoal: tempWaterGoal }));
      setIsEditingWaterGoal(false);
    }
  };

  const handleCancelWaterGoal = () => {
    setTempWaterGoal(userStats.waterGoal);
    setIsEditingWaterGoal(false);
  };

  const handleEditMeal = (mealName: string, currentCalories: number) => {
    setEditingMeal(mealName);
    setTempCalories(prev => ({ ...prev, [mealName]: currentCalories }));
  };

  const handleSaveMeal = (mealName: string) => {
    const newCalories = tempCalories[mealName];
    if (newCalories >= 0 && newCalories <= 2000) {
      // Update total calories by calculating the difference
      const currentMealCalories = getMealCalories(mealName);
      const difference = newCalories - currentMealCalories;
      setUserStats(prev => ({
        ...prev,
        todayCalories: Math.max(0, prev.todayCalories + difference)
      }));
      setEditingMeal(null);
    }
  };

  const handleCancelMeal = () => {
    setEditingMeal(null);
    setTempCalories({});
  };

  const getMealCalories = (mealName: string) => {
    const mealsData = [
      { name: 'Breakfast', calories: 420 },
      { name: 'Lunch', calories: 520 },
      { name: 'Dinner', calories: 0 },
      { name: 'Snacks', calories: 300 }
    ];
    return mealsData.find(meal => meal.name === mealName)?.calories || 0;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">NutriTrack</h1>
            </div>

            <div className="flex items-center space-x-4">
              <Link href="/settings" className="p-2 text-gray-400 hover:text-gray-600">
                <Settings className="w-5 h-5" />
              </Link>
              <Link href="/profile" className="p-2 text-gray-400 hover:text-gray-600">
                <User className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Compact Welcome Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {getGreeting()}!
            </h2>
            <p className="text-sm text-gray-600 flex items-center">
              {getCurrentDate()} • <Flame className="w-4 h-4 mx-1 text-orange-500" /> {userStats.streak} day streak
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">{userStats.mealsLogged}</div>
              <div className="text-xs text-gray-500">meals</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">{caloriesPercentage}%</div>
              <div className="text-xs text-gray-500">calories</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-blue-400">{waterPercentage}%</div>
              <div className="text-xs text-gray-500">water</div>
            </div>
          </div>
        </div>

        {/* Main Dashboard Grid - Optimized Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Primary Calorie Card */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Daily Calories</h3>
              <span className="text-sm font-semibold text-blue-600">{caloriesPercentage}%</span>
            </div>
            <div className="flex items-center">
              {/* Compact Calorie Ring */}
              <div className="relative w-20 h-20">
                <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="32" stroke="#E5E7EB" strokeWidth="6" fill="none" />
                  <circle
                    cx="40" cy="40" r="32" stroke="#3B82F6" strokeWidth="6" fill="none"
                    strokeLinecap="round" strokeDasharray={`${201 * (caloriesPercentage / 100)} 201`}
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-xs font-bold text-gray-900">{Math.round(caloriesPercentage)}%</div>
                </div>
              </div>
              <div className="ml-4 flex-1">
                <div className="text-2xl font-bold text-gray-900">{userStats.todayCalories}</div>
                <div className="text-sm text-gray-600">of {userStats.goalCalories} calories</div>
                <div className="text-xs text-gray-500 mt-1">
                  {userStats.goalCalories - userStats.todayCalories} remaining
                </div>
              </div>
            </div>
          </div>

          {/* Macronutrients Card - Compact */}
          <div className="card">
            <h4 className="font-semibold text-gray-900 mb-4">Macros</h4>
            <div className="flex justify-between items-center">
              {/* Protein Ring */}
              <div className="text-center">
                <div className="relative w-16 h-16 mx-auto mb-1">
                  <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="24" stroke="#FEE2E2" strokeWidth="6" fill="none" />
                    <circle
                      cx="32" cy="32" r="24" stroke="#EF4444" strokeWidth="6" fill="none"
                      strokeLinecap="round" strokeDasharray={`${151 * (proteinPercentage / 100)} 151`}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-xs font-bold text-gray-900">{userStats.protein}g</div>
                  </div>
                </div>
                <div className="text-xs text-gray-600">Protein</div>
              </div>

              {/* Carbs Ring */}
              <div className="text-center">
                <div className="relative w-16 h-16 mx-auto mb-1">
                  <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="24" stroke="#FEF3C7" strokeWidth="6" fill="none" />
                    <circle
                      cx="32" cy="32" r="24" stroke="#F59E0B" strokeWidth="6" fill="none"
                      strokeLinecap="round" strokeDasharray={`${151 * (carbsPercentage / 100)} 151`}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-xs font-bold text-gray-900">{userStats.carbs}g</div>
                  </div>
                </div>
                <div className="text-xs text-gray-600">Carbs</div>
              </div>

              {/* Fats Ring */}
              <div className="text-center">
                <div className="relative w-16 h-16 mx-auto mb-1">
                  <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="24" stroke="#F3E8FF" strokeWidth="6" fill="none" />
                    <circle
                      cx="32" cy="32" r="24" stroke="#8B5CF6" strokeWidth="6" fill="none"
                      strokeLinecap="round" strokeDasharray={`${151 * (fatsPercentage / 100)} 151`}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-xs font-bold text-gray-900">{userStats.fats}g</div>
                  </div>
                </div>
                <div className="text-xs text-gray-600">Fats</div>
              </div>
            </div>
          </div>

          {/* Water Intake - Modern Design */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Droplets className="w-5 h-5 text-blue-500 mr-2" />
                <h4 className="font-semibold text-gray-900">Water Intake</h4>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-semibold text-blue-600">{waterPercentage}%</span>
                <button
                  onClick={handleEditWaterGoal}
                  className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                  title="Edit water goal"
                >
                  <Edit3 className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Water Progress Ring */}
            <div className="flex items-center mb-4">
              <div className="relative w-16 h-16">
                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="24" stroke="#E0F2FE" strokeWidth="6" fill="none" />
                  <circle
                    cx="32" cy="32" r="24" stroke="#0EA5E9" strokeWidth="6" fill="none"
                    strokeLinecap="round" strokeDasharray={`${151 * (waterPercentage / 100)} 151`}
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Droplets className="w-6 h-6 text-blue-500" />
                </div>
              </div>
              <div className="ml-4 flex-1">
                <div className="text-lg font-bold text-gray-900">{userStats.water}</div>
                {isEditingWaterGoal ? (
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-sm text-gray-600">of</span>
                    <input
                      type="number"
                      value={tempWaterGoal}
                      onChange={(e) => setTempWaterGoal(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
                      className="w-16 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                      min="1"
                      max="20"
                    />
                    <span className="text-sm text-gray-600">glasses</span>
                    <div className="flex space-x-1">
                      <button
                        onClick={handleSaveWaterGoal}
                        className="p-1 text-green-600 hover:bg-green-100 rounded"
                        title="Save"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                      <button
                        onClick={handleCancelWaterGoal}
                        className="p-1 text-red-600 hover:bg-red-100 rounded"
                        title="Cancel"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="text-sm text-gray-600">of {userStats.waterGoal} glasses</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {Math.max(0, userStats.waterGoal - userStats.water)} remaining today
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Water Action Button */}
            <button
              onClick={addWater}
              disabled={waterPercentage >= 100}
              className={`group w-full flex items-center justify-center py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                waterPercentage >= 100
                  ? 'bg-green-100 text-green-700 cursor-not-allowed'
                  : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
              }`}
            >
              {waterPercentage >= 100 ? (
                <>
                  <div className="w-6 h-6 rounded-full bg-green-200 flex items-center justify-center mr-2">
                    <Award className="w-4 h-4" />
                  </div>
                  Goal Reached!
                </>
              ) : (
                <>
                  <div className="w-6 h-6 rounded-full bg-blue-200 group-hover:bg-blue-300 flex items-center justify-center mr-2 transition-colors">
                    <Plus className="w-4 h-4" />
                  </div>
                  Add Glass
                </>
              )}
            </button>
          </div>
        </div>

        {/* Today's Meals - Compact Grid */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Today's Meals</h3>
            <Link href="/food-logging" className="text-blue-600 text-sm hover:text-blue-700 font-medium">
              Log meal →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              { name: 'Breakfast', time: '8:30 AM', items: ['Oatmeal with berries', 'Greek yogurt'], calories: 420, icon: Coffee, color: 'text-orange-600' },
              { name: 'Lunch', time: '12:45 PM', items: ['Grilled chicken salad', 'Whole grain roll'], calories: 520, icon: Sun, color: 'text-yellow-600' },
              { name: 'Dinner', time: '7:00 PM', items: [], calories: 0, icon: Moon, color: 'text-blue-600' },
              { name: 'Snacks', time: 'Throughout day', items: ['Apple', 'Almonds'], calories: 300, icon: Apple, color: 'text-green-600' }
            ].map((meal) => (
              <div key={meal.name} className="card">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center">
                    <meal.icon className={`w-5 h-5 mr-2 ${meal.color}`} />
                    <div>
                      <h4 className="font-medium text-gray-900 text-sm">{meal.name}</h4>
                      <p className="text-xs text-gray-500">{meal.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">{meal.calories}</div>
                    <div className="text-xs text-gray-500">cal</div>
                  </div>
                </div>

                {meal.items.length === 0 ? (
                  <button className="group w-full py-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-400 hover:border-blue-300 hover:text-blue-600 transition-colors text-sm flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-gray-200 group-hover:bg-blue-100 flex items-center justify-center mb-2 transition-colors">
                      <Plus className="w-4 h-4" />
                    </div>
                    Add {meal.name.toLowerCase()}
                  </button>
                ) : (
                  <div className="space-y-1">
                    {meal.items.slice(0, 2).map((item, index) => (
                      <div key={index} className="text-xs text-gray-600 truncate">
                        • {item}
                      </div>
                    ))}
                    {meal.items.length > 2 && (
                      <div className="text-xs text-gray-400">
                        +{meal.items.length - 2} more
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Row - Insights & Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Progress */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Weekly Progress</h3>
              <div className="flex items-center text-green-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span className="text-sm font-semibold">+2.3%</span>
              </div>
            </div>
            <p className="text-sm text-gray-700 mb-4">
              Great progress! You're staying consistent with your nutrition goals.
            </p>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">85%</div>
                <div className="text-xs text-gray-500">Goal days</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">1.2kg</div>
                <div className="text-xs text-gray-500">Progress</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-orange-600">{userStats.streak}</div>
                <div className="text-xs text-gray-500">Day streak</div>
              </div>
            </div>
          </div>

          {/* Quick Actions & Tips */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <BarChart3 className="w-4 h-4 text-blue-600 mr-2" />
                  <span className="text-sm text-gray-700">View detailed analytics</span>
                </div>
                <Link href="/analytics" className="text-blue-600 text-sm hover:text-blue-700">View →</Link>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Target className="w-4 h-4 text-purple-600 mr-2" />
                  <span className="text-sm text-gray-700">Update goals & targets</span>
                </div>
                <Link href="/goals" className="text-blue-600 text-sm hover:text-blue-700">Edit →</Link>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 text-green-600 mr-2" />
                  <span className="text-sm text-gray-700">Plan tomorrow's meals</span>
                </div>
                <Link href="/meal-planner" className="text-blue-600 text-sm hover:text-blue-700">Plan →</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}