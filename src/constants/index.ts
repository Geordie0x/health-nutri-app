export const APP_CONFIG = {
  name: 'NutriTrack',
  description: 'Premium health and nutrition tracking app',
  version: '1.0.0',
  author: 'NutriTrack Team',
  email: 'hello@nutritrack.app',
  website: 'https://nutritrack.app',
} as const;

export const API_ENDPOINTS = {
  auth: {
    login: '/api/auth/login',
    register: '/api/auth/register',
    logout: '/api/auth/logout',
    refresh: '/api/auth/refresh',
    forgotPassword: '/api/auth/forgot-password',
    resetPassword: '/api/auth/reset-password',
  },
  user: {
    profile: '/api/user/profile',
    preferences: '/api/user/preferences',
    goals: '/api/user/goals',
    stats: '/api/user/stats',
  },
  food: {
    search: '/api/food/search',
    details: '/api/food',
    create: '/api/food',
    barcode: '/api/food/barcode',
    recognize: '/api/food/recognize',
  },
  meals: {
    log: '/api/meals',
    day: '/api/meals/day',
    week: '/api/meals/week',
    month: '/api/meals/month',
  },
  recipes: {
    list: '/api/recipes',
    create: '/api/recipes',
    details: '/api/recipes',
    search: '/api/recipes/search',
  },
  weight: {
    log: '/api/weight',
    history: '/api/weight/history',
  },
} as const;

export const MEAL_TYPES = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
} as const;

export const FOOD_CATEGORIES = {
  fruits: 'Fruits',
  vegetables: 'Vegetables',
  grains: 'Grains & Cereals',
  proteins: 'Proteins',
  dairy: 'Dairy & Eggs',
  fats: 'Fats & Oils',
  beverages: 'Beverages',
  snacks: 'Snacks & Sweets',
  condiments: 'Condiments & Sauces',
  supplements: 'Supplements',
} as const;

export const NUTRITION_UNITS = {
  calories: 'cal',
  protein: 'g',
  carbs: 'g',
  fats: 'g',
  fiber: 'g',
  sugar: 'g',
  sodium: 'mg',
  saturatedFat: 'g',
  transFat: 'g',
  cholesterol: 'mg',
  potassium: 'mg',
  water: 'ml',
} as const;

export const MACRO_COLORS = {
  protein: 'rose',
  carbs: 'amber',
  fats: 'purple',
} as const;

export const DAILY_VALUE_REFERENCES = {
  // Based on 2000 calorie diet
  calories: 2000,
  totalFat: 65, // g
  saturatedFat: 20, // g
  cholesterol: 300, // mg
  sodium: 2300, // mg
  totalCarbs: 300, // g
  fiber: 25, // g
  sugar: 50, // g (added sugars)
  protein: 50, // g
  vitaminA: 900, // mcg
  vitaminC: 90, // mg
  vitaminD: 20, // mcg
  calcium: 1300, // mg
  iron: 18, // mg
  potassium: 4700, // mg
} as const;

export const FORM_VALIDATION = {
  email: {
    required: 'Email is required',
    invalid: 'Please enter a valid email address',
  },
  password: {
    required: 'Password is required',
    minLength: 'Password must be at least 8 characters',
    weak: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  },
  name: {
    required: 'Name is required',
    minLength: 'Name must be at least 2 characters',
  },
  calories: {
    required: 'Daily calorie goal is required',
    min: 'Calorie goal must be at least 1000',
    max: 'Calorie goal must be less than 5000',
  },
  macros: {
    required: 'Macro goals are required',
    min: 'Macro values must be greater than 0',
  },
} as const;

export const ANIMATION_DURATIONS = {
  fast: 150,
  normal: 250,
  slow: 350,
} as const;

export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export const STORAGE_KEYS = {
  user: 'nutritrack_user',
  preferences: 'nutritrack_preferences',
  theme: 'nutritrack_theme',
  onboarding: 'nutritrack_onboarding_completed',
  recentSearches: 'nutritrack_recent_searches',
  favoriteFoods: 'nutritrack_favorite_foods',
} as const;

export const NOTIFICATION_TYPES = {
  success: 'success',
  error: 'error',
  warning: 'warning',
  info: 'info',
} as const;

export const PWA_CONFIG = {
  name: 'NutriTrack',
  shortName: 'NutriTrack',
  description: 'Premium health and nutrition tracking app',
  themeColor: '#22c55e',
  backgroundColor: '#ffffff',
  display: 'standalone',
  orientation: 'portrait',
  startUrl: '/',
  scope: '/',
} as const;

export const IMAGE_CONFIG = {
  maxFileSize: 5 * 1024 * 1024, // 5MB
  allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  maxDimensions: {
    width: 1920,
    height: 1080,
  },
} as const;

export const SEARCH_CONFIG = {
  debounceDelay: 300, // ms
  minQueryLength: 2,
  maxResults: 20,
  cacheTimeout: 5 * 60 * 1000, // 5 minutes
} as const;