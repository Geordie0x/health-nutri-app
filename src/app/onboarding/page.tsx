'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, User, Target, Activity, Utensils } from 'lucide-react';

type OnboardingStep = 'personal' | 'goals' | 'activity' | 'dietary' | 'complete';

interface UserProfile {
  age: string;
  gender: string;
  height: string;
  weight: string;
  goal: string;
  activityLevel: string;
  dietaryRestrictions: string[];
}

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('personal');
  const [isLoading, setIsLoading] = useState(false);

  const [profile, setProfile] = useState<UserProfile>({
    age: '',
    gender: '',
    height: '',
    weight: '',
    goal: '',
    activityLevel: '',
    dietaryRestrictions: []
  });

  const steps = [
    { id: 'personal', title: 'Personal Info', icon: User },
    { id: 'goals', title: 'Health Goals', icon: Target },
    { id: 'activity', title: 'Activity Level', icon: Activity },
    { id: 'dietary', title: 'Dietary Prefs', icon: Utensils }
  ];

  const currentStepIndex = steps.findIndex(step => step.id === currentStep);

  const handleNext = () => {
    const stepOrder: OnboardingStep[] = ['personal', 'goals', 'activity', 'dietary', 'complete'];
    const currentIndex = stepOrder.indexOf(currentStep);
    if (currentIndex < stepOrder.length - 1) {
      setCurrentStep(stepOrder[currentIndex + 1]);
    }
  };

  const handleBack = () => {
    const stepOrder: OnboardingStep[] = ['personal', 'goals', 'activity', 'dietary'];
    const currentIndex = stepOrder.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(stepOrder[currentIndex - 1]);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);

    // Simulate API call to save profile
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Save profile and redirect to dashboard
    localStorage.setItem('userProfile', JSON.stringify(profile));
    router.push('/dashboard');
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  const toggleDietaryRestriction = (restriction: string) => {
    setProfile(prev => ({
      ...prev,
      dietaryRestrictions: prev.dietaryRestrictions.includes(restriction)
        ? prev.dietaryRestrictions.filter(r => r !== restriction)
        : [...prev.dietaryRestrictions, restriction]
    }));
  };

  const isStepComplete = () => {
    switch (currentStep) {
      case 'personal':
        return profile.age && profile.gender && profile.height && profile.weight;
      case 'goals':
        return profile.goal;
      case 'activity':
        return profile.activityLevel;
      case 'dietary':
        return true; // Optional step
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={currentStep === 'personal' ? () => router.push('/') : handleBack}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </button>

            <div className="text-sm text-gray-500">
              Step {currentStepIndex + 1} of {steps.length}
            </div>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const isActive = step.id === currentStep;
              const isCompleted = index < currentStepIndex;

              return (
                <div key={step.id} className="flex items-center">
                  <div className={`progress-step ${
                    isCompleted ? 'completed' : isActive ? 'active' : 'inactive'
                  }`}>
                    {isCompleted ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <StepIcon className="w-4 h-4" />
                    )}
                  </div>

                  <div className="ml-3">
                    <p className={`text-sm font-medium ${
                      isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      {step.title}
                    </p>
                  </div>

                  {index < steps.length - 1 && (
                    <div className={`flex-1 h-px mx-8 ${
                      isCompleted ? 'bg-green-600' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          {/* Personal Information Step */}
          {currentStep === 'personal' && (
            <div className="space-y-8">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  Tell us about yourself
                </h1>
                <p className="text-lg text-gray-600">
                  We'll use this information to personalize your nutrition goals
                </p>
              </div>

              <div className="card space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Age
                    </label>
                    <input
                      type="number"
                      value={profile.age}
                      onChange={(e) => updateProfile({ age: e.target.value })}
                      className="input"
                      placeholder="Enter your age"
                      min="13"
                      max="120"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Gender
                    </label>
                    <select
                      value={profile.gender}
                      onChange={(e) => updateProfile({ gender: e.target.value })}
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      value={profile.height}
                      onChange={(e) => updateProfile({ height: e.target.value })}
                      className="input"
                      placeholder="Enter height in cm"
                      min="100"
                      max="250"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      value={profile.weight}
                      onChange={(e) => updateProfile({ weight: e.target.value })}
                      className="input"
                      placeholder="Enter weight in kg"
                      min="30"
                      max="300"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Health Goals Step */}
          {currentStep === 'goals' && (
            <div className="space-y-8">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  What's your primary goal?
                </h1>
                <p className="text-lg text-gray-600">
                  This helps us recommend the right nutrition plan for you
                </p>
              </div>

              <div className="space-y-4">
                {[
                  { value: 'lose-weight', title: 'Lose Weight', desc: 'Create a calorie deficit to lose weight safely' },
                  { value: 'gain-weight', title: 'Gain Weight', desc: 'Build muscle and gain healthy weight' },
                  { value: 'maintain', title: 'Maintain Weight', desc: 'Keep your current weight and improve nutrition' },
                  { value: 'build-muscle', title: 'Build Muscle', desc: 'Focus on protein and strength training support' },
                  { value: 'improve-health', title: 'Improve Overall Health', desc: 'Better nutrition habits and balanced eating' }
                ].map((goal) => (
                  <button
                    key={goal.value}
                    onClick={() => updateProfile({ goal: goal.value })}
                    className={`w-full text-left p-6 rounded-lg border-2 transition-colors ${
                      profile.goal === goal.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {goal.title}
                    </h3>
                    <p className="text-gray-600">
                      {goal.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Activity Level Step */}
          {currentStep === 'activity' && (
            <div className="space-y-8">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  How active are you?
                </h1>
                <p className="text-lg text-gray-600">
                  We'll adjust your calorie recommendations based on your activity level
                </p>
              </div>

              <div className="space-y-4">
                {[
                  { value: 'sedentary', title: 'Sedentary', desc: 'Little to no exercise, desk job' },
                  { value: 'lightly-active', title: 'Lightly Active', desc: 'Light exercise 1-3 days per week' },
                  { value: 'moderately-active', title: 'Moderately Active', desc: 'Moderate exercise 3-5 days per week' },
                  { value: 'very-active', title: 'Very Active', desc: 'Hard exercise 6-7 days per week' },
                  { value: 'extremely-active', title: 'Extremely Active', desc: 'Physical job plus exercise or training twice per day' }
                ].map((level) => (
                  <button
                    key={level.value}
                    onClick={() => updateProfile({ activityLevel: level.value })}
                    className={`w-full text-left p-6 rounded-lg border-2 transition-colors ${
                      profile.activityLevel === level.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {level.title}
                    </h3>
                    <p className="text-gray-600">
                      {level.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Dietary Preferences Step */}
          {currentStep === 'dietary' && (
            <div className="space-y-8">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  Any dietary restrictions?
                </h1>
                <p className="text-lg text-gray-600">
                  Select all that apply (or skip if none)
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  'Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free',
                  'Nut-Free', 'Keto', 'Paleo', 'Low-Carb', 'Halal',
                  'Kosher', 'Low-Sodium', 'Diabetic'
                ].map((restriction) => (
                  <button
                    key={restriction}
                    onClick={() => toggleDietaryRestriction(restriction)}
                    className={`p-4 text-center rounded-lg border-2 transition-colors ${
                      profile.dietaryRestrictions.includes(restriction)
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <span className="font-medium">
                      {restriction}
                    </span>
                  </button>
                ))}
              </div>

              <div className="text-center">
                <button
                  onClick={() => updateProfile({ dietaryRestrictions: [] })}
                  className="text-gray-500 hover:text-gray-700 underline"
                >
                  Clear all selections
                </button>
              </div>
            </div>
          )}

          {/* Complete Step */}
          {currentStep === 'complete' && (
            <div className="text-center space-y-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-10 h-10 text-green-600" />
              </div>

              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  You're all set!
                </h1>
                <p className="text-lg text-gray-600">
                  We're creating your personalized nutrition plan based on your preferences
                </p>
              </div>

              <button
                onClick={handleComplete}
                disabled={isLoading}
                className="btn-primary px-8 py-4 text-lg"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Creating Your Plan...
                  </>
                ) : (
                  'Start Tracking Your Nutrition'
                )}
              </button>
            </div>
          )}

          {/* Navigation */}
          {currentStep !== 'complete' && (
            <div className="flex justify-between pt-8">
              <button
                onClick={handleBack}
                disabled={currentStep === 'personal'}
                className={`btn-secondary ${
                  currentStep === 'personal' ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back
              </button>

              <button
                onClick={currentStep === 'dietary' ? () => setCurrentStep('complete') : handleNext}
                disabled={!isStepComplete()}
                className={`btn-primary ${
                  !isStepComplete() ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {currentStep === 'dietary' ? 'Complete Setup' : 'Continue'}
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}