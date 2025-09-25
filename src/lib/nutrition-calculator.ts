interface UserProfile {
  age: string;
  gender: string;
  height: string; // cm
  weight: string; // kg
  goal: string;
  activityLevel: string;
  dietaryRestrictions: string[];
}

interface NutritionTargets {
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fats: number; // grams
  water: number; // glasses
}

// Activity level multipliers for TDEE calculation
const ACTIVITY_MULTIPLIERS = {
  'sedentary': 1.2,
  'lightly-active': 1.375,
  'moderately-active': 1.55,
  'very-active': 1.725,
  'extremely-active': 1.9
};

// Goal adjustments (calories per day)
const GOAL_ADJUSTMENTS = {
  'lose-weight': -500, // 1 lb per week
  'gain-weight': 500,  // 1 lb per week
  'maintain': 0,
  'build-muscle': 300, // Slight surplus for muscle building
  'improve-health': 0
};

/**
 * Calculate Basal Metabolic Rate using Mifflin-St Jeor Equation
 */
function calculateBMR(age: number, gender: string, height: number, weight: number): number {
  if (gender === 'male') {
    return (10 * weight) + (6.25 * height) - (5 * age) + 5;
  } else {
    return (10 * weight) + (6.25 * height) - (5 * age) - 161;
  }
}

/**
 * Calculate Total Daily Energy Expenditure
 */
function calculateTDEE(bmr: number, activityLevel: string): number {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel as keyof typeof ACTIVITY_MULTIPLIERS] || 1.2;
  return bmr * multiplier;
}

/**
 * Calculate personalized nutrition targets based on user profile
 */
export function calculateNutritionTargets(profile: UserProfile): NutritionTargets {
  const age = parseInt(profile.age);
  const height = parseInt(profile.height);
  const weight = parseInt(profile.weight);

  // Validate inputs
  if (!age || !height || !weight || age < 13 || age > 120 || height < 100 || weight < 30) {
    // Return default values if invalid input
    return {
      calories: 2000,
      protein: 150,
      carbs: 200,
      fats: 70,
      water: 8
    };
  }

  // Calculate BMR and TDEE
  const bmr = calculateBMR(age, profile.gender, height, weight);
  const tdee = calculateTDEE(bmr, profile.activityLevel);

  // Adjust calories based on goal
  const goalAdjustment = GOAL_ADJUSTMENTS[profile.goal as keyof typeof GOAL_ADJUSTMENTS] || 0;
  const targetCalories = Math.round(tdee + goalAdjustment);

  // Calculate macro targets based on goal
  let proteinRatio = 0.25; // 25% of calories from protein
  let fatRatio = 0.25; // 25% of calories from fat
  let carbRatio = 0.50; // 50% of calories from carbs

  // Adjust ratios based on goal
  switch (profile.goal) {
    case 'lose-weight':
      proteinRatio = 0.30; // Higher protein for weight loss
      fatRatio = 0.25;
      carbRatio = 0.45;
      break;
    case 'build-muscle':
      proteinRatio = 0.30; // Higher protein for muscle building
      fatRatio = 0.25;
      carbRatio = 0.45;
      break;
    case 'gain-weight':
      proteinRatio = 0.20; // More carbs for weight gain
      fatRatio = 0.25;
      carbRatio = 0.55;
      break;
  }

  // Calculate macro grams (protein and carbs = 4 cal/g, fat = 9 cal/g)
  const proteinGrams = Math.round((targetCalories * proteinRatio) / 4);
  const fatGrams = Math.round((targetCalories * fatRatio) / 9);
  const carbGrams = Math.round((targetCalories * carbRatio) / 4);

  // Calculate water intake (basic recommendation: 35ml per kg body weight, converted to ~250ml glasses)
  const waterGlasses = Math.round((weight * 35) / 250);

  return {
    calories: Math.max(1200, targetCalories), // Minimum 1200 calories
    protein: proteinGrams,
    carbs: carbGrams,
    fats: fatGrams,
    water: Math.min(Math.max(6, waterGlasses), 12) // Between 6-12 glasses
  };
}

/**
 * Get user profile from localStorage
 */
export function getUserProfile(): UserProfile | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem('userProfile');
    if (!stored) return null;
    return JSON.parse(stored) as UserProfile;
  } catch (error) {
    console.error('Error parsing user profile:', error);
    return null;
  }
}

/**
 * Get nutrition targets for current user
 */
export function getUserNutritionTargets(): NutritionTargets {
  const profile = getUserProfile();

  if (!profile) {
    // Return default targets if no profile found
    return {
      calories: 2000,
      protein: 150,
      carbs: 200,
      fats: 70,
      water: 8
    };
  }

  return calculateNutritionTargets(profile);
}