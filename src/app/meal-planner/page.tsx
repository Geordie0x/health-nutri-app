'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getUserNutritionTargets } from '@/lib/nutrition-calculator';
import {
  ArrowLeft,
  Calendar,
  Plus,
  Edit3,
  Trash2,
  Clock,
  ChefHat,
  Target,
  Coffee,
  Sun,
  Moon,
  Apple,
  Save,
  Copy,
  Settings,
  User
} from 'lucide-react';

interface PlannedMeal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  prepTime?: string;
  servings?: number;
}

interface DayPlan {
  date: string;
  breakfast: PlannedMeal[];
  lunch: PlannedMeal[];
  dinner: PlannedMeal[];
  snacks: PlannedMeal[];
}

export default function MealPlannerPage() {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const [targets, setTargets] = useState({
    calories: 2000,
    protein: 150,
    carbs: 200,
    fats: 70
  });

  const [weekPlan, setWeekPlan] = useState<{ [date: string]: DayPlan }>({});
  const [isAddingMeal, setIsAddingMeal] = useState<string | null>(null);
  const [newMealName, setNewMealName] = useState('');

  // Sample meal suggestions
  const mealSuggestions = {
    breakfast: [
      { name: 'Overnight Oats with Berries', calories: 320, protein: 12, carbs: 58, fats: 8, prepTime: '5 min' },
      { name: 'Scrambled Eggs with Toast', calories: 380, protein: 18, carbs: 32, fats: 22, prepTime: '10 min' },
      { name: 'Greek Yogurt Parfait', calories: 290, protein: 20, carbs: 35, fats: 8, prepTime: '5 min' },
      { name: 'Avocado Toast', calories: 350, protein: 12, carbs: 35, fats: 18, prepTime: '8 min' }
    ],
    lunch: [
      { name: 'Grilled Chicken Salad', calories: 420, protein: 35, carbs: 18, fats: 22, prepTime: '15 min' },
      { name: 'Turkey & Swiss Sandwich', calories: 480, protein: 28, carbs: 42, fats: 20, prepTime: '10 min' },
      { name: 'Quinoa Buddha Bowl', calories: 520, protein: 18, carbs: 68, fats: 18, prepTime: '20 min' },
      { name: 'Salmon & Rice Bowl', calories: 580, protein: 32, carbs: 48, fats: 28, prepTime: '25 min' }
    ],
    dinner: [
      { name: 'Grilled Chicken & Vegetables', calories: 450, protein: 38, carbs: 25, fats: 20, prepTime: '30 min' },
      { name: 'Spaghetti Bolognese', calories: 620, protein: 28, carbs: 75, fats: 18, prepTime: '45 min' },
      { name: 'Beef Stir-fry with Rice', calories: 540, protein: 32, carbs: 48, fats: 22, prepTime: '20 min' },
      { name: 'Baked Salmon with Sweet Potato', calories: 490, protein: 35, carbs: 38, fats: 20, prepTime: '35 min' }
    ],
    snacks: [
      { name: 'Apple with Peanut Butter', calories: 190, protein: 8, carbs: 24, fats: 8, prepTime: '2 min' },
      { name: 'Greek Yogurt', calories: 130, protein: 15, carbs: 8, fats: 4, prepTime: '1 min' },
      { name: 'Mixed Nuts', calories: 160, protein: 6, carbs: 6, fats: 14, prepTime: '0 min' },
      { name: 'Protein Smoothie', calories: 220, protein: 20, carbs: 18, fats: 6, prepTime: '5 min' }
    ]
  };

  useEffect(() => {
    const nutritionTargets = getUserNutritionTargets();
    setTargets(nutritionTargets);
  }, []);

  const getCurrentPlan = (): DayPlan => {
    return weekPlan[selectedDate] || {
      date: selectedDate,
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: []
    };
  };

  const updateDayPlan = (updatedPlan: DayPlan) => {
    setWeekPlan(prev => ({
      ...prev,
      [selectedDate]: updatedPlan
    }));
  };

  const addMealToPlan = (mealType: keyof Omit<DayPlan, 'date'>, meal: PlannedMeal) => {
    const currentPlan = getCurrentPlan();
    const updatedPlan = {
      ...currentPlan,
      [mealType]: [...currentPlan[mealType], { ...meal, id: Date.now().toString() }]
    };
    updateDayPlan(updatedPlan);
  };

  const removeMealFromPlan = (mealType: keyof Omit<DayPlan, 'date'>, mealId: string) => {
    const currentPlan = getCurrentPlan();
    const updatedPlan = {
      ...currentPlan,
      [mealType]: currentPlan[mealType].filter(meal => meal.id !== mealId)
    };
    updateDayPlan(updatedPlan);
  };

  const addCustomMeal = (mealType: keyof Omit<DayPlan, 'date'>) => {
    if (newMealName.trim()) {
      const customMeal: PlannedMeal = {
        id: Date.now().toString(),
        name: newMealName.trim(),
        calories: 300,
        protein: 20,
        carbs: 25,
        fats: 15,
        prepTime: '15 min'
      };
      addMealToPlan(mealType, customMeal);
      setNewMealName('');
      setIsAddingMeal(null);
    }
  };

  const copyFromPreviousDay = () => {
    const previousDate = new Date(selectedDate);
    previousDate.setDate(previousDate.getDate() - 1);
    const prevDateStr = previousDate.toISOString().split('T')[0];

    const previousPlan = weekPlan[prevDateStr];
    if (previousPlan) {
      const copiedPlan = {
        ...previousPlan,
        date: selectedDate
      };
      updateDayPlan(copiedPlan);
    }
  };

  const currentPlan = getCurrentPlan();
  const totalCalories = [...currentPlan.breakfast, ...currentPlan.lunch, ...currentPlan.dinner, ...currentPlan.snacks]
    .reduce((sum, meal) => sum + meal.calories, 0);

  const totalProtein = [...currentPlan.breakfast, ...currentPlan.lunch, ...currentPlan.dinner, ...currentPlan.snacks]
    .reduce((sum, meal) => sum + meal.protein, 0);

  const getDateOptions = () => {
    const options = [];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
      const dayNum = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      options.push({
        value: dateStr,
        label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dayName,
        sublabel: dayNum
      });
    }

    return options;
  };

  const mealTypes = [
    { key: 'breakfast' as const, name: 'Breakfast', icon: Coffee, color: 'text-orange-600', time: '7:00 - 10:00 AM' },
    { key: 'lunch' as const, name: 'Lunch', icon: Sun, color: 'text-yellow-600', time: '12:00 - 2:00 PM' },
    { key: 'dinner' as const, name: 'Dinner', icon: Moon, color: 'text-blue-600', time: '6:00 - 8:00 PM' },
    { key: 'snacks' as const, name: 'Snacks', icon: Apple, color: 'text-green-600', time: 'Throughout day' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/dashboard" className="flex items-center text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Dashboard
            </Link>

            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Meal Planner</h1>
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

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Date Selector */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Plan Your Meals</h2>
            <p className="text-gray-600">Organize your daily nutrition in advance</p>
          </div>

          <div className="flex items-center space-x-4">
            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="input min-w-[200px]"
            >
              {getDateOptions().map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} - {option.sublabel}
                </option>
              ))}
            </select>

            <button
              onClick={copyFromPreviousDay}
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              title="Copy from previous day"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy Previous
            </button>
          </div>
        </div>

        {/* Daily Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Planned Calories</p>
                <p className="text-2xl font-bold text-gray-900">{totalCalories}</p>
                <p className="text-xs text-gray-500">Goal: {targets.calories}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Protein</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(totalProtein)}g</p>
                <p className="text-xs text-gray-500">Goal: {targets.protein}g</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Meals Planned</p>
                <p className="text-2xl font-bold text-gray-900">
                  {[...currentPlan.breakfast, ...currentPlan.lunch, ...currentPlan.dinner, ...currentPlan.snacks].length}
                </p>
                <p className="text-xs text-gray-500">For {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long' })}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Meal Planning Sections */}
        <div className="space-y-6">
          {mealTypes.map((mealType) => (
            <div key={mealType.key} className="card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <mealType.icon className={`w-5 h-5 mr-2 ${mealType.color}`} />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{mealType.name}</h3>
                    <p className="text-sm text-gray-500">{mealType.time}</p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">
                    {currentPlan[mealType.key].reduce((sum, meal) => sum + meal.calories, 0)} cal
                  </div>
                  <div className="text-xs text-gray-500">
                    {currentPlan[mealType.key].length} item{currentPlan[mealType.key].length !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>

              {/* Current Planned Meals */}
              {currentPlan[mealType.key].length > 0 && (
                <div className="space-y-2 mb-4">
                  {currentPlan[mealType.key].map((meal) => (
                    <div key={meal.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg group">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{meal.name}</h4>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <span>{meal.calories} cal</span>
                          <span className="mx-2">•</span>
                          <span>{meal.protein}g protein</span>
                          {meal.prepTime && (
                            <>
                              <span className="mx-2">•</span>
                              <span className="flex items-center">
                                <Clock className="w-3 h-3 mr-1" />
                                {meal.prepTime}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => removeMealFromPlan(mealType.key, meal.id)}
                        className="ml-2 p-1 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Meal Section */}
              {isAddingMeal === mealType.key ? (
                <div className="border-2 border-dashed border-blue-300 rounded-lg p-4 bg-blue-50">
                  <div className="mb-4">
                    <input
                      type="text"
                      value={newMealName}
                      onChange={(e) => setNewMealName(e.target.value)}
                      placeholder="Enter custom meal name..."
                      className="w-full input"
                      onKeyPress={(e) => e.key === 'Enter' && addCustomMeal(mealType.key)}
                      autoFocus
                    />
                    <div className="flex justify-end space-x-2 mt-2">
                      <button
                        onClick={() => {
                          setIsAddingMeal(null);
                          setNewMealName('');
                        }}
                        className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => addCustomMeal(mealType.key)}
                        disabled={!newMealName.trim()}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300"
                      >
                        Add Meal
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-blue-200 pt-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Or choose a suggestion:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {mealSuggestions[mealType.key].map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => {
                            addMealToPlan(mealType.key, { ...suggestion, id: Date.now().toString() });
                            setIsAddingMeal(null);
                          }}
                          className="text-left p-3 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
                        >
                          <div className="font-medium text-gray-900 text-sm mb-1">{suggestion.name}</div>
                          <div className="text-xs text-gray-600">
                            {suggestion.calories} cal • {suggestion.protein}g protein • {suggestion.prepTime}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setIsAddingMeal(mealType.key)}
                  className="group w-full py-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-400 hover:border-blue-300 hover:text-blue-600 transition-colors text-sm flex flex-col items-center"
                >
                  <div className="w-8 h-8 rounded-full bg-gray-200 group-hover:bg-blue-100 flex items-center justify-center mb-2 transition-colors">
                    <Plus className="w-4 h-4" />
                  </div>
                  Add {mealType.name.toLowerCase()} meal
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Progress Summary */}
        {totalCalories > 0 && (
          <div className="card mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Progress Preview</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className={`text-2xl font-bold ${
                  totalCalories >= targets.calories * 0.9 && totalCalories <= targets.calories * 1.1
                    ? 'text-green-600'
                    : totalCalories > targets.calories * 1.1
                    ? 'text-orange-600'
                    : 'text-red-600'
                }`}>
                  {Math.round((totalCalories / targets.calories) * 100)}%
                </div>
                <div className="text-sm text-gray-600">Calorie Goal</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${
                  totalProtein >= targets.protein * 0.8 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {Math.round((totalProtein / targets.protein) * 100)}%
                </div>
                <div className="text-sm text-gray-600">Protein Goal</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {[...currentPlan.breakfast, ...currentPlan.lunch, ...currentPlan.dinner, ...currentPlan.snacks].length}
                </div>
                <div className="text-sm text-gray-600">Meals Planned</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {Math.round([...currentPlan.breakfast, ...currentPlan.lunch, ...currentPlan.dinner, ...currentPlan.snacks]
                    .reduce((sum, meal) => sum + (parseInt(meal.prepTime?.replace(/\D/g, '') || '15')), 0))}
                </div>
                <div className="text-sm text-gray-600">Total Prep (min)</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}