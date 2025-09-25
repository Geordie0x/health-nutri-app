'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Camera,
  Search,
  QrCode,
  ArrowLeft,
  Plus,
  Trash2,
  CheckCircle2,
  Utensils,
  Settings,
  User
} from 'lucide-react';

interface Food {
  id: number;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving: string;
  brand?: string;
  verified?: boolean;
  timestamp?: Date;
}


interface MealPeriod {
  id: string;
  name: string;
  timeRange: string;
  calories: number;
  foods: Food[];
}

export default function FoodLoggingPage() {
  const [activeMode, setActiveMode] = useState<'search' | 'camera' | 'barcode'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Food[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [captureResult, setCaptureResult] = useState<Food | null>(null);
  const [scanResult, setScanResult] = useState<Food | null>(null);

  // Organize foods by meal periods
  const [mealPeriods, setMealPeriods] = useState<MealPeriod[]>([
    { id: 'breakfast', name: 'Breakfast', timeRange: '6:00 - 10:00', calories: 0, foods: [] },
    { id: 'lunch', name: 'Lunch', timeRange: '11:00 - 15:00', calories: 0, foods: [] },
    { id: 'dinner', name: 'Dinner', timeRange: '17:00 - 21:00', calories: 0, foods: [] },
    { id: 'snacks', name: 'Snacks', timeRange: 'Anytime', calories: 0, foods: [] }
  ]);

  const [selectedMealPeriod, setSelectedMealPeriod] = useState<string>('breakfast');

  // Enhanced food database with more realistic data
  const foodDatabase: Food[] = [
    { id: 1, name: 'Grilled Chicken Breast', calories: 231, protein: 43.5, carbs: 0, fat: 5, serving: '100g', verified: true },
    { id: 2, name: 'Brown Rice, cooked', calories: 112, protein: 2.3, carbs: 23, fat: 0.9, serving: '1/2 cup' },
    { id: 3, name: 'Steamed Broccoli', calories: 25, protein: 3, carbs: 5, fat: 0.3, serving: '1 cup', verified: true },
    { id: 4, name: 'Quinoa, cooked', calories: 158, protein: 6, carbs: 27, fat: 3.6, serving: '1/2 cup' },
    { id: 5, name: 'Greek Yogurt, plain', calories: 100, protein: 17, carbs: 6, fat: 0, serving: '150g', verified: true },
    { id: 6, name: 'Avocado', calories: 160, protein: 2, carbs: 8.5, fat: 14.7, serving: '1/2 medium', verified: true },
    { id: 7, name: 'Salmon, grilled', calories: 206, protein: 22, carbs: 0, fat: 12, serving: '100g', verified: true },
    { id: 8, name: 'Sweet Potato, baked', calories: 112, protein: 2, carbs: 26, fat: 0.1, serving: '1 medium' },
    { id: 9, name: 'Almonds, raw', calories: 164, protein: 6, carbs: 6, fat: 14, serving: '28g (24 nuts)' },
    { id: 10, name: 'Oatmeal, cooked', calories: 68, protein: 2.4, carbs: 12, fat: 1.4, serving: '1/2 cup' },
    { id: 11, name: 'Banana, medium', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, serving: '1 medium', verified: true },
    { id: 12, name: 'Eggs, scrambled', calories: 140, protein: 12, carbs: 1, fat: 10, serving: '2 large' }
  ];


  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setIsSearching(true);

    // Simulate API delay
    setTimeout(() => {
      if (query.length > 1) {
        const filtered = foodDatabase.filter(food =>
          food.name.toLowerCase().includes(query.toLowerCase())
        );
        setSearchResults(filtered);
      } else {
        setSearchResults([]);
      }
      setIsSearching(false);
    }, 300);
  };


  const addFoodToMeal = (food: Food, mealPeriodId: string) => {
    const foodWithTimestamp = {
      ...food,
      timestamp: new Date(),
      id: Date.now() + Math.random() // Ensure unique ID
    };

    setMealPeriods(prev => prev.map(meal => {
      if (meal.id === mealPeriodId) {
        const updatedFoods = [...meal.foods, foodWithTimestamp];
        const updatedCalories = updatedFoods.reduce((sum, f) => sum + f.calories, 0);
        return { ...meal, foods: updatedFoods, calories: updatedCalories };
      }
      return meal;
    }));
  };

  const removeFoodFromMeal = (foodId: number, mealPeriodId: string) => {
    setMealPeriods(prev => prev.map(meal => {
      if (meal.id === mealPeriodId) {
        const updatedFoods = meal.foods.filter(f => f.id !== foodId);
        const updatedCalories = updatedFoods.reduce((sum, f) => sum + f.calories, 0);
        return { ...meal, foods: updatedFoods, calories: updatedCalories };
      }
      return meal;
    }));
  };

  const totalCaloriesToday = mealPeriods.reduce((sum, meal) => sum + meal.calories, 0);
  const getCurrentMealPeriod = () => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 11) return 'breakfast';
    if (hour >= 11 && hour < 16) return 'lunch';
    if (hour >= 17 && hour < 22) return 'dinner';
    return 'snacks';
  };

  // Instant camera capture - simulates taking photo immediately
  const handleInstantCapture = () => {
    setIsCapturing(true);
    setCaptureResult(null);

    // Simulate camera processing
    setTimeout(() => {
      const mockRecognizedFood: Food = {
        id: Date.now(),
        name: 'Mixed Green Salad',
        calories: 180,
        protein: 8,
        carbs: 15,
        fat: 12,
        serving: '1 large bowl',
        verified: true
      };
      setCaptureResult(mockRecognizedFood);
      setIsCapturing(false);
    }, 2500);
  };

  // Instant barcode scan - simulates scanning immediately
  const handleInstantScan = () => {
    setIsScanning(true);
    setScanResult(null);

    // Simulate barcode processing
    setTimeout(() => {
      const mockScannedFood: Food = {
        id: Date.now(),
        name: 'Quest Protein Bar, Cookies & Cream',
        calories: 190,
        protein: 21,
        carbs: 22,
        fat: 8,
        serving: '1 bar (60g)',
        brand: 'Quest Nutrition',
        verified: true
      };
      setScanResult(mockScannedFood);
      setIsScanning(false);
    }, 1800);
  };

  // Quick add function for recognized/scanned foods
  const quickAddFood = (food: Food) => {
    const currentMeal = getCurrentMealPeriod();
    addFoodToMeal(food, currentMeal);

    // Clear results after adding
    setCaptureResult(null);
    setScanResult(null);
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
              <h1 className="text-xl font-bold text-gray-900">Food Logging</h1>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-lg font-bold text-blue-600">{totalCaloriesToday}</div>
                <div className="text-xs text-gray-500">calories today</div>
              </div>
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
        {/* Quick Add Bar */}
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Quick Add</h2>
            <div className="flex space-x-2">
              {['search', 'camera', 'barcode'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setActiveMode(mode as 'search' | 'camera' | 'barcode')}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeMode === mode
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {mode === 'search' && <Search className="w-4 h-4" />}
                  {mode === 'camera' && <Camera className="w-4 h-4" />}
                  {mode === 'barcode' && <QrCode className="w-4 h-4" />}
                  <span className="capitalize">{mode}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Search Interface */}
          {activeMode === 'search' && (
            <div className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search foods (e.g., chicken, banana, oatmeal)..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                {isSearching && (
                  <div className="absolute right-3 top-3.5">
                    <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>

              {searchResults.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm max-h-64 overflow-y-auto">
                  {searchResults.map((food) => (
                    <div key={food.id} className="p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center mb-1">
                            <h4 className="font-medium text-gray-900">{food.name}</h4>
                            {food.verified && (
                              <CheckCircle2 className="w-4 h-4 text-green-500 ml-2" />
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-1">
                            {food.calories} calories per {food.serving}
                          </p>
                          <div className="flex space-x-4 text-xs text-gray-500">
                            <span>Protein: {food.protein}g</span>
                            <span>Carbs: {food.carbs}g</span>
                            <span>Fat: {food.fat}g</span>
                          </div>
                        </div>

                        {/* Meal Selection */}
                        <div className="flex items-center space-x-2 ml-4">
                          <select
                            value={selectedMealPeriod}
                            onChange={(e) => setSelectedMealPeriod(e.target.value)}
                            className="text-xs border border-gray-300 rounded px-2 py-1"
                          >
                            {mealPeriods.map((meal) => (
                              <option key={meal.id} value={meal.id}>
                                {meal.name}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => addFoodToMeal(food, selectedMealPeriod)}
                            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {searchQuery.length > 1 && searchResults.length === 0 && !isSearching && (
                <div className="text-center py-6 text-gray-500">
                  <Search className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p>No results found for "{searchQuery}"</p>
                  <p className="text-sm">Try a different search term</p>
                </div>
              )}
            </div>
          )}


          {/* Camera Mode - Instant Capture */}
          {activeMode === 'camera' && (
            <div className="space-y-4">
              {!isCapturing && !captureResult && (
                <div className="bg-black rounded-lg overflow-hidden relative" style={{aspectRatio: '4/3'}}>
                  <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                    <div className="text-center text-white">
                      <Camera className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="text-sm opacity-75">Camera preview would appear here</p>
                    </div>
                  </div>

                  {/* Camera Viewfinder Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-64 h-48 border-2 border-white/50 rounded-lg relative">
                      <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-white"></div>
                      <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-white"></div>
                      <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-white"></div>
                      <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-white"></div>
                    </div>
                  </div>

                  {/* Capture Button */}
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                    <button
                      onClick={handleInstantCapture}
                      className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="w-12 h-12 bg-blue-500 rounded-full hover:bg-blue-600 transition-colors"></div>
                    </button>
                  </div>
                </div>
              )}

              {/* Processing State */}
              {isCapturing && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Analyzing Image...</h3>
                  <p className="text-gray-600">AI is identifying the food in your photo</p>
                </div>
              )}

              {/* Results */}
              {captureResult && (
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center mb-3">
                    <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                    <h3 className="text-lg font-medium text-gray-900">Food Identified!</h3>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{captureResult.name}</h4>
                      <p className="text-sm text-gray-600 mb-1">
                        {captureResult.calories} calories per {captureResult.serving}
                      </p>
                      <div className="flex space-x-4 text-xs text-gray-500">
                        <span>Protein: {captureResult.protein}g</span>
                        <span>Carbs: {captureResult.carbs}g</span>
                        <span>Fat: {captureResult.fat}g</span>
                      </div>
                    </div>
                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => setCaptureResult(null)}
                        className="px-3 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                      >
                        Retake
                      </button>
                      <button
                        onClick={() => quickAddFood(captureResult)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                      >
                        Add to {getCurrentMealPeriod()}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Barcode Mode - Instant Scan */}
          {activeMode === 'barcode' && (
            <div className="space-y-4">
              {!isScanning && !scanResult && (
                <div className="bg-black rounded-lg overflow-hidden relative" style={{aspectRatio: '4/3'}}>
                  <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                    <div className="text-center text-white">
                      <QrCode className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="text-sm opacity-75">Point camera at barcode</p>
                    </div>
                  </div>

                  {/* Barcode Scanner Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-72 h-24 border-2 border-red-500/70 rounded relative">
                      <div className="absolute inset-0 bg-red-500/10"></div>
                      <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-red-500 animate-pulse"></div>
                    </div>
                  </div>

                  {/* Auto-scan simulation */}
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                    <button
                      onClick={handleInstantScan}
                      className="px-4 py-2 bg-white/20 backdrop-blur text-white rounded-lg hover:bg-white/30 transition-colors text-sm"
                    >
                      Tap to scan manually
                    </button>
                  </div>
                </div>
              )}

              {/* Scanning State */}
              {isScanning && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <QrCode className="w-8 h-8 text-purple-600 animate-pulse" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Scanning Barcode...</h3>
                  <p className="text-gray-600">Looking up product information</p>
                </div>
              )}

              {/* Scan Results */}
              {scanResult && (
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center mb-3">
                    <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                    <h3 className="text-lg font-medium text-gray-900">Product Found!</h3>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{scanResult.name}</h4>
                      {scanResult.brand && (
                        <p className="text-sm text-gray-500 mb-1">{scanResult.brand}</p>
                      )}
                      <p className="text-sm text-gray-600 mb-1">
                        {scanResult.calories} calories per {scanResult.serving}
                      </p>
                      <div className="flex space-x-4 text-xs text-gray-500">
                        <span>Protein: {scanResult.protein}g</span>
                        <span>Carbs: {scanResult.carbs}g</span>
                        <span>Fat: {scanResult.fat}g</span>
                      </div>
                    </div>
                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => setScanResult(null)}
                        className="px-3 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                      >
                        Scan Again
                      </button>
                      <button
                        onClick={() => quickAddFood(scanResult)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                      >
                        Add to {getCurrentMealPeriod()}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Meal Periods */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {mealPeriods.map((meal) => (
            <div key={meal.id} className="card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{meal.name}</h3>
                  <p className="text-sm text-gray-500">{meal.timeRange}</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-blue-600">{meal.calories}</div>
                  <div className="text-xs text-gray-500">calories</div>
                </div>
              </div>

              {meal.foods.length === 0 ? (
                <div className="text-center py-6 text-gray-500">
                  <Utensils className="w-6 h-6 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No foods logged for {meal.name.toLowerCase()}</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {meal.foods.map((food) => (
                    <div key={food.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg group">
                      <div className="flex-1">
                        <div className="flex items-center mb-1">
                          <h4 className="font-medium text-gray-900">{food.name}</h4>
                          {food.verified && (
                            <CheckCircle2 className="w-3 h-3 text-green-500 ml-1" />
                          )}
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span>{food.serving} • {food.calories} cal</span>
                          <span className="text-xs">
                            {food.timestamp && new Date(food.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFoodFromMeal(food.id, meal.id)}
                        className="ml-2 p-1 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}