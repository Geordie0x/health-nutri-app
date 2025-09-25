'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getUserProfile, calculateNutritionTargets, getUserNutritionTargets } from '@/lib/nutrition-calculator';
import {
  ArrowLeft,
  Target,
  Activity,
  TrendingUp,
  Save,
  RotateCcw,
  User,
  Scale,
  Ruler,
  Calendar,
  Zap,
  Settings
} from 'lucide-react';

interface GoalFormData {
  age: string;
  gender: string;
  height: string;
  weight: string;
  goal: string;
  activityLevel: string;
  dietaryRestrictions: string[];
}

export default function GoalsPage() {
  const [formData, setFormData] = useState<GoalFormData>({
    age: '',
    gender: '',
    height: '',
    weight: '',
    goal: '',
    activityLevel: '',
    dietaryRestrictions: []
  });

  const [currentTargets, setCurrentTargets] = useState({
    calories: 2000,
    protein: 150,
    carbs: 200,
    fats: 70,
    water: 8
  });

  const [previewTargets, setPreviewTargets] = useState(currentTargets);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load user profile on mount
  useEffect(() => {
    const profile = getUserProfile();
    if (profile) {
      setFormData(profile);
    }

    const targets = getUserNutritionTargets();
    setCurrentTargets(targets);
    setPreviewTargets(targets);
  }, []);

  // Update preview when form changes
  useEffect(() => {
    if (formData.age && formData.gender && formData.height && formData.weight && formData.goal && formData.activityLevel) {
      const newTargets = calculateNutritionTargets(formData);
      setPreviewTargets(newTargets);

      // Check if there are changes
      const hasChanges = JSON.stringify(newTargets) !== JSON.stringify(currentTargets) ||
                        JSON.stringify(formData) !== JSON.stringify(getUserProfile() || {});
      setHasChanges(hasChanges);
    }
  }, [formData, currentTargets]);

  const handleInputChange = (field: keyof GoalFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleDietaryRestriction = (restriction: string) => {
    setFormData(prev => ({
      ...prev,
      dietaryRestrictions: prev.dietaryRestrictions.includes(restriction)
        ? prev.dietaryRestrictions.filter(r => r !== restriction)
        : [...prev.dietaryRestrictions, restriction]
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Save to localStorage (in real app, would save to backend)
    localStorage.setItem('userProfile', JSON.stringify(formData));
    setCurrentTargets(previewTargets);
    setHasChanges(false);
    setIsSaving(false);
  };

  const handleReset = () => {
    const profile = getUserProfile();
    if (profile) {
      setFormData(profile);
    }
    const targets = getUserNutritionTargets();
    setPreviewTargets(targets);
    setHasChanges(false);
  };

  const targetDifference = {
    calories: previewTargets.calories - currentTargets.calories,
    protein: previewTargets.protein - currentTargets.protein,
    carbs: previewTargets.carbs - currentTargets.carbs,
    fats: previewTargets.fats - currentTargets.fats,
    water: previewTargets.water - currentTargets.water
  };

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
              <h1 className="text-xl font-bold text-gray-900">Goals & Targets</h1>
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Update Your Goals</h2>
          <p className="text-gray-600">
            Adjust your profile information to get personalized nutrition targets that match your current goals.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <div className="card">
              <div className="flex items-center mb-4">
                <User className="w-5 h-5 text-blue-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={formData.age}
                      onChange={(e) => handleInputChange('age', e.target.value)}
                      className="input pl-10"
                      placeholder="Enter your age"
                      min="13"
                      max="120"
                    />
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    className="input"
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm)</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={formData.height}
                      onChange={(e) => handleInputChange('height', e.target.value)}
                      className="input pl-10"
                      placeholder="Enter height"
                      min="100"
                      max="250"
                    />
                    <Ruler className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={formData.weight}
                      onChange={(e) => handleInputChange('weight', e.target.value)}
                      className="input pl-10"
                      placeholder="Enter weight"
                      min="30"
                      max="300"
                    />
                    <Scale className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Goals */}
            <div className="card">
              <div className="flex items-center mb-4">
                <Target className="w-5 h-5 text-purple-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Health Goals</h3>
              </div>

              <div className="space-y-3">
                {[
                  { value: 'lose-weight', title: 'Lose Weight', desc: 'Create a calorie deficit to lose weight safely' },
                  { value: 'gain-weight', title: 'Gain Weight', desc: 'Build muscle and gain healthy weight' },
                  { value: 'maintain', title: 'Maintain Weight', desc: 'Keep current weight and improve nutrition' },
                  { value: 'build-muscle', title: 'Build Muscle', desc: 'Focus on protein and strength training support' },
                  { value: 'improve-health', title: 'Improve Overall Health', desc: 'Better nutrition habits and balanced eating' }
                ].map((goal) => (
                  <button
                    key={goal.value}
                    onClick={() => handleInputChange('goal', goal.value)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                      formData.goal === goal.value
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <h4 className="font-medium text-gray-900 mb-1">{goal.title}</h4>
                    <p className="text-sm text-gray-600">{goal.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Activity Level */}
            <div className="card">
              <div className="flex items-center mb-4">
                <Activity className="w-5 h-5 text-green-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Activity Level</h3>
              </div>

              <div className="space-y-3">
                {[
                  { value: 'sedentary', title: 'Sedentary', desc: 'Little to no exercise, desk job' },
                  { value: 'lightly-active', title: 'Lightly Active', desc: 'Light exercise 1-3 days per week' },
                  { value: 'moderately-active', title: 'Moderately Active', desc: 'Moderate exercise 3-5 days per week' },
                  { value: 'very-active', title: 'Very Active', desc: 'Hard exercise 6-7 days per week' },
                  { value: 'extremely-active', title: 'Extremely Active', desc: 'Physical job plus exercise or training twice per day' }
                ].map((level) => (
                  <button
                    key={level.value}
                    onClick={() => handleInputChange('activityLevel', level.value)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                      formData.activityLevel === level.value
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <h4 className="font-medium text-gray-900 mb-1">{level.title}</h4>
                    <p className="text-sm text-gray-600">{level.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Dietary Restrictions */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Dietary Restrictions (Optional)</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  'Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free',
                  'Nut-Free', 'Keto', 'Paleo', 'Low-Carb', 'Halal',
                  'Kosher', 'Low-Sodium', 'Diabetic'
                ].map((restriction) => (
                  <button
                    key={restriction}
                    onClick={() => toggleDietaryRestriction(restriction)}
                    className={`p-3 text-sm text-center rounded-lg border-2 transition-colors ${
                      formData.dietaryRestrictions.includes(restriction)
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    {restriction}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Preview Section */}
          <div className="space-y-6">
            {/* Current vs New Targets */}
            <div className="card">
              <div className="flex items-center mb-4">
                <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Target Preview</h3>
              </div>

              <div className="space-y-4">
                {[
                  { key: 'calories', label: 'Daily Calories', unit: '' },
                  { key: 'protein', label: 'Protein', unit: 'g' },
                  { key: 'carbs', label: 'Carbs', unit: 'g' },
                  { key: 'fats', label: 'Fats', unit: 'g' },
                  { key: 'water', label: 'Water', unit: ' glasses' }
                ].map(({ key, label, unit }) => {
                  const current = currentTargets[key as keyof typeof currentTargets];
                  const preview = previewTargets[key as keyof typeof previewTargets];
                  const diff = targetDifference[key as keyof typeof targetDifference];

                  return (
                    <div key={key} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                      <span className="text-sm font-medium text-gray-700">{label}</span>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gray-900">
                          {preview}{unit}
                        </div>
                        {diff !== 0 && (
                          <div className={`text-xs ${diff > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {diff > 0 ? '+' : ''}{diff}{unit} from current
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={handleSave}
                disabled={!hasChanges || isSaving}
                className={`w-full flex items-center justify-center py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                  hasChanges && !isSaving
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isSaving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </button>

              <button
                onClick={handleReset}
                disabled={!hasChanges}
                className={`w-full flex items-center justify-center py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                  hasChanges
                    ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset Changes
              </button>
            </div>

            {!hasChanges && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                    <Target className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-green-800">Goals Up to Date</h4>
                    <p className="text-xs text-green-700">Your nutrition targets are current</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}