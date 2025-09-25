'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getUserNutritionTargets } from '@/lib/nutrition-calculator';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Award,
  Flame,
  Settings,
  User
} from 'lucide-react';

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | '3months'>('week');
  const [targets, setTargets] = useState({
    calories: 2000,
    protein: 150,
    carbs: 200,
    fats: 70,
    water: 8
  });

  useEffect(() => {
    const nutritionTargets = getUserNutritionTargets();
    setTargets(nutritionTargets);
  }, []);

  // Mock data - in real app would come from API
  const weeklyData = [
    { day: 'Mon', calories: 1850, protein: 140, carbs: 180, fats: 65, water: 8 },
    { day: 'Tue', calories: 2100, protein: 155, carbs: 220, fats: 75, water: 7 },
    { day: 'Wed', calories: 1950, protein: 145, carbs: 190, fats: 70, water: 9 },
    { day: 'Thu', calories: 2200, protein: 160, carbs: 240, fats: 80, water: 8 },
    { day: 'Fri', calories: 1800, protein: 135, carbs: 170, fats: 62, water: 6 },
    { day: 'Sat', calories: 2050, protein: 150, carbs: 200, fats: 72, water: 8 },
    { day: 'Sun', calories: 1900, protein: 142, carbs: 185, fats: 68, water: 7 }
  ];

  const avgCalories = Math.round(weeklyData.reduce((sum, day) => sum + day.calories, 0) / weeklyData.length);
  const avgProtein = Math.round(weeklyData.reduce((sum, day) => sum + day.protein, 0) / weeklyData.length);
  const avgCarbs = Math.round(weeklyData.reduce((sum, day) => sum + day.carbs, 0) / weeklyData.length);
  const avgFats = Math.round(weeklyData.reduce((sum, day) => sum + day.fats, 0) / weeklyData.length);
  const avgWater = Math.round(weeklyData.reduce((sum, day) => sum + day.water, 0) / weeklyData.length * 10) / 10;

  const caloriesTrend = avgCalories > targets.calories ? 'up' : 'down';
  const proteinTrend = avgProtein > targets.protein ? 'up' : 'down';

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
              <h1 className="text-xl font-bold text-gray-900">Analytics</h1>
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
        {/* Time Range Selector */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Nutrition Analytics</h2>
          <div className="flex space-x-1 bg-gray-200 rounded-lg p-1">
            {(['week', 'month', '3months'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  timeRange === range
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {range === '3months' ? '3 Months' : range === 'month' ? 'Month' : 'Week'}
              </button>
            ))}
          </div>
        </div>

        {/* Key Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Daily Calories</p>
                <p className="text-2xl font-bold text-gray-900">{avgCalories}</p>
                <div className="flex items-center mt-1">
                  {caloriesTrend === 'up' ? (
                    <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                  )}
                  <span className={`text-sm ${caloriesTrend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {Math.abs(avgCalories - targets.calories)} from goal
                  </span>
                </div>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Flame className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Protein</p>
                <p className="text-2xl font-bold text-gray-900">{avgProtein}g</p>
                <div className="flex items-center mt-1">
                  {proteinTrend === 'up' ? (
                    <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                  )}
                  <span className={`text-sm ${proteinTrend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {Math.abs(avgProtein - targets.protein)}g from goal
                  </span>
                </div>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <Activity className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tracking Streak</p>
                <p className="text-2xl font-bold text-gray-900">12 days</p>
                <p className="text-sm text-green-600 mt-1">Personal best!</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Goal Achievement</p>
                <p className="text-2xl font-bold text-gray-900">85%</p>
                <p className="text-sm text-blue-600 mt-1">This week</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Target className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Weekly Calorie Chart */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Daily Calories</h3>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>
            <div className="space-y-3">
              {weeklyData.map((day) => {
                const percentage = (day.calories / targets.calories) * 100;
                const isOver = percentage > 100;
                return (
                  <div key={day.day} className="flex items-center">
                    <div className="w-8 text-sm font-medium text-gray-600">{day.day}</div>
                    <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2 relative">
                      <div
                        className={`h-2 rounded-full ${isOver ? 'bg-orange-500' : 'bg-blue-500'}`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                      {isOver && (
                        <div className="absolute right-0 top-0 h-2 w-1 bg-red-500 rounded-r-full" />
                      )}
                    </div>
                    <div className="w-16 text-sm font-medium text-gray-900 text-right">
                      {day.calories}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Daily Goal: {targets.calories} calories</span>
                <span className="text-gray-900 font-medium">Avg: {avgCalories} calories</span>
              </div>
            </div>
          </div>

          {/* Macro Distribution */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Macro Distribution</h3>
              <PieChart className="w-5 h-5 text-gray-400" />
            </div>
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-2 relative">
                  <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="24" stroke="#FEE2E2" strokeWidth="6" fill="none" />
                    <circle
                      cx="32" cy="32" r="24" stroke="#EF4444" strokeWidth="6" fill="none"
                      strokeLinecap="round" strokeDasharray={`${151 * (avgProtein / targets.protein)} 151`}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-xs font-bold text-gray-900">{avgProtein}g</div>
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-900">Protein</div>
                <div className="text-xs text-gray-500">Goal: {targets.protein}g</div>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-2 relative">
                  <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="24" stroke="#FEF3C7" strokeWidth="6" fill="none" />
                    <circle
                      cx="32" cy="32" r="24" stroke="#F59E0B" strokeWidth="6" fill="none"
                      strokeLinecap="round" strokeDasharray={`${151 * (avgCarbs / targets.carbs)} 151`}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-xs font-bold text-gray-900">{avgCarbs}g</div>
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-900">Carbs</div>
                <div className="text-xs text-gray-500">Goal: {targets.carbs}g</div>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-2 relative">
                  <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="24" stroke="#F3E8FF" strokeWidth="6" fill="none" />
                    <circle
                      cx="32" cy="32" r="24" stroke="#8B5CF6" strokeWidth="6" fill="none"
                      strokeLinecap="round" strokeDasharray={`${151 * (avgFats / targets.fats)} 151`}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-xs font-bold text-gray-900">{avgFats}g</div>
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-900">Fats</div>
                <div className="text-xs text-gray-500">Goal: {targets.fats}g</div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-3">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Weekly Insights</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• {avgProtein >= targets.protein ? 'Great protein intake!' : 'Consider adding more protein sources'}</li>
                <li>• {avgWater >= targets.water ? 'Excellent hydration!' : 'Try to drink more water daily'}</li>
                <li>• Calories are {avgCalories > targets.calories ? 'above' : 'within'} your target range</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Detailed Table */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Daily Breakdown</h3>
            <Calendar className="w-5 h-5 text-gray-400" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 font-medium text-gray-900">Day</th>
                  <th className="text-right py-3 font-medium text-gray-900">Calories</th>
                  <th className="text-right py-3 font-medium text-gray-900">Protein (g)</th>
                  <th className="text-right py-3 font-medium text-gray-900">Carbs (g)</th>
                  <th className="text-right py-3 font-medium text-gray-900">Fats (g)</th>
                  <th className="text-right py-3 font-medium text-gray-900">Water</th>
                  <th className="text-right py-3 font-medium text-gray-900">Goal %</th>
                </tr>
              </thead>
              <tbody>
                {weeklyData.map((day, index) => {
                  const goalPercentage = Math.round((day.calories / targets.calories) * 100);
                  return (
                    <tr key={day.day} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                      <td className="py-3 font-medium text-gray-900">{day.day}</td>
                      <td className="py-3 text-right text-gray-900">{day.calories}</td>
                      <td className="py-3 text-right text-gray-600">{day.protein}</td>
                      <td className="py-3 text-right text-gray-600">{day.carbs}</td>
                      <td className="py-3 text-right text-gray-600">{day.fats}</td>
                      <td className="py-3 text-right text-gray-600">{day.water}</td>
                      <td className={`py-3 text-right font-medium ${
                        goalPercentage >= 85 && goalPercentage <= 115
                          ? 'text-green-600'
                          : goalPercentage > 115
                          ? 'text-orange-600'
                          : 'text-red-600'
                      }`}>
                        {goalPercentage}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}