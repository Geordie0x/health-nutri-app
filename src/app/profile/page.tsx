'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getUserProfile, getUserNutritionTargets } from '@/lib/nutrition-calculator';
import {
  ArrowLeft,
  User,
  Edit3,
  Target,
  Activity,
  Calendar,
  TrendingUp,
  Award,
  Settings,
  Mail,
  MapPin,
  Phone,
  Camera,
  Badge
} from 'lucide-react';

interface UserProfile {
  age: string;
  gender: string;
  height: string;
  weight: string;
  goal: string;
  activityLevel: string;
  dietaryRestrictions: string[];
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [targets, setTargets] = useState({
    calories: 2000,
    protein: 150,
    carbs: 200,
    fats: 70,
    water: 8
  });

  const [stats] = useState({
    streakDays: 12,
    totalMealsLogged: 156,
    goalsAchieved: 48,
    joinedDate: '2024-01-15'
  });

  useEffect(() => {
    const userProfile = getUserProfile();
    if (userProfile) {
      setProfile(userProfile);
    }

    const nutritionTargets = getUserNutritionTargets();
    setTargets(nutritionTargets);
  }, []);

  const getGoalDisplayName = (goal: string) => {
    const goalMap: { [key: string]: string } = {
      'lose-weight': 'Lose Weight',
      'gain-weight': 'Gain Weight',
      'maintain': 'Maintain Weight',
      'build-muscle': 'Build Muscle',
      'improve-health': 'Improve Overall Health'
    };
    return goalMap[goal] || goal;
  };

  const getActivityDisplayName = (level: string) => {
    const activityMap: { [key: string]: string } = {
      'sedentary': 'Sedentary',
      'lightly-active': 'Lightly Active',
      'moderately-active': 'Moderately Active',
      'very-active': 'Very Active',
      'extremely-active': 'Extremely Active'
    };
    return activityMap[level] || level;
  };

  const calculateAge = () => {
    if (!profile?.age) return 0;
    return parseInt(profile.age);
  };

  const calculateBMI = () => {
    if (!profile?.height || !profile?.weight) return 0;
    const heightM = parseInt(profile.height) / 100;
    const weightKg = parseInt(profile.weight);
    return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { category: 'Underweight', color: 'text-blue-600' };
    if (bmi < 25) return { category: 'Normal weight', color: 'text-green-600' };
    if (bmi < 30) return { category: 'Overweight', color: 'text-orange-600' };
    return { category: 'Obese', color: 'text-red-600' };
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  const bmi = calculateBMI();
  const bmiInfo = getBMICategory(bmi);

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
              <User className="w-5 h-5 text-blue-600 mr-2" />
              <h1 className="text-xl font-bold text-gray-900">My Profile</h1>
            </div>

            <div className="flex items-center space-x-2">
              <Link href="/settings" className="p-2 text-gray-400 hover:text-gray-600">
                <Settings className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Profile Header */}
        <div className="card mb-6">
          <div className="flex items-start space-x-6">
            {/* Profile Picture */}
            <div className="relative">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <User className="w-12 h-12 text-white" />
              </div>
              <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full border-2 border-gray-200 flex items-center justify-center hover:bg-gray-50">
                <Camera className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">John Doe</h2>
                  <p className="text-gray-600">Member since {new Date(stats.joinedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                </div>
                <Link href="/goals" className="btn-secondary flex items-center">
                  <Edit3 className="w-4 h-4 mr-2" />
                  Edit Profile
                </Link>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{stats.streakDays}</div>
                  <div className="text-xs text-gray-500">Day Streak</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{stats.totalMealsLogged}</div>
                  <div className="text-xs text-gray-500">Meals Logged</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{stats.goalsAchieved}</div>
                  <div className="text-xs text-gray-500">Goals Hit</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">{bmi}</div>
                  <div className="text-xs text-gray-500">BMI</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Personal Information */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
              <Link href="/goals" className="text-blue-600 hover:text-blue-700 text-sm">
                Edit →
              </Link>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-700">Age</span>
                <span className="text-sm text-gray-900">{calculateAge()} years old</span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-700">Gender</span>
                <span className="text-sm text-gray-900 capitalize">{profile.gender}</span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-700">Height</span>
                <span className="text-sm text-gray-900">{profile.height} cm</span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-700">Weight</span>
                <span className="text-sm text-gray-900">{profile.weight} kg</span>
              </div>

              <div className="flex items-center justify-between py-2">
                <span className="text-sm font-medium text-gray-700">BMI</span>
                <div className="text-right">
                  <div className="text-sm text-gray-900">{bmi}</div>
                  <div className={`text-xs ${bmiInfo.color}`}>{bmiInfo.category}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Goals & Activity */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Goals & Activity</h3>
              <Link href="/goals" className="text-blue-600 hover:text-blue-700 text-sm">
                Update →
              </Link>
            </div>

            <div className="space-y-4">
              <div className="flex items-center py-2 border-b border-gray-100">
                <Target className="w-4 h-4 text-purple-600 mr-3" />
                <div>
                  <div className="text-sm font-medium text-gray-900">Primary Goal</div>
                  <div className="text-sm text-gray-600">{getGoalDisplayName(profile.goal)}</div>
                </div>
              </div>

              <div className="flex items-center py-2 border-b border-gray-100">
                <Activity className="w-4 h-4 text-green-600 mr-3" />
                <div>
                  <div className="text-sm font-medium text-gray-900">Activity Level</div>
                  <div className="text-sm text-gray-600">{getActivityDisplayName(profile.activityLevel)}</div>
                </div>
              </div>

              {profile.dietaryRestrictions.length > 0 && (
                <div className="py-2">
                  <div className="text-sm font-medium text-gray-900 mb-2">Dietary Restrictions</div>
                  <div className="flex flex-wrap gap-2">
                    {profile.dietaryRestrictions.map((restriction, index) => (
                      <span key={index} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                        {restriction}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Nutrition Targets */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Daily Targets</h3>
              <Link href="/goals" className="text-blue-600 hover:text-blue-700 text-sm">
                Adjust →
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-lg font-bold text-blue-600">{targets.calories}</div>
                <div className="text-xs text-blue-800">Calories</div>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-lg font-bold text-red-600">{targets.protein}g</div>
                <div className="text-xs text-red-800">Protein</div>
              </div>
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-lg font-bold text-yellow-600">{targets.carbs}g</div>
                <div className="text-xs text-yellow-800">Carbs</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-lg font-bold text-purple-600">{targets.fats}g</div>
                <div className="text-xs text-purple-800">Fats</div>
              </div>
            </div>
          </div>

          {/* Achievements */}
          <div className="card">
            <div className="flex items-center mb-4">
              <Award className="w-5 h-5 text-yellow-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Achievements</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center p-3 bg-green-50 rounded-lg">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                  <Badge className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <div className="text-sm font-medium text-green-900">Week Warrior</div>
                  <div className="text-xs text-green-700">7-day streak</div>
                </div>
              </div>

              <div className="flex items-center p-3 bg-blue-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                  <Target className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm font-medium text-blue-900">Goal Getter</div>
                  <div className="text-xs text-blue-700">50 goals hit</div>
                </div>
              </div>

              <div className="flex items-center p-3 bg-purple-50 rounded-lg">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                  <TrendingUp className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <div className="text-sm font-medium text-purple-900">Consistency</div>
                  <div className="text-xs text-purple-700">100 meals logged</div>
                </div>
              </div>

              <div className="flex items-center p-3 bg-orange-50 rounded-lg">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                  <Calendar className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <div className="text-sm font-medium text-orange-900">Early Bird</div>
                  <div className="text-xs text-orange-700">Log before 9 AM</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}