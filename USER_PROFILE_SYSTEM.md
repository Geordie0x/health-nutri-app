# User Profile System

This document describes the comprehensive user profile and health goals system implemented for the health nutrition app.

## Overview

The user profile system consists of:
- **Database Schema**: Comprehensive Supabase tables with RLS policies
- **Type Definitions**: Complete TypeScript interfaces and validation types
- **Services Layer**: CRUD operations and BMR/TDEE calculations
- **React Hooks**: Convenient state management and API integration
- **Onboarding Integration**: Seamless transition from onboarding to full profile

## Database Structure

### Tables

1. **user_profiles**: Basic user information
   - `id`, `display_name`, `avatar_url`
   - Links to `auth.users(id)`

2. **user_goals**: Health and fitness goals
   - Goal type, target/current weight, physical stats
   - BMR and TDEE calculations (cached)
   - Activity level and timeline
   - Only one active goal per user

3. **user_preferences**: App and dietary preferences
   - Daily macro and calorie targets
   - Dietary restrictions array
   - App preferences (theme, measurement system, notifications)
   - Timezone and language settings

4. **user_goal_history**: Change tracking
   - Logs modifications to goals over time
   - Useful for progress tracking and analytics

### Views

- **user_complete_profile**: Joined view of profile, active goal, and preferences

## Type System

Located in `src/types/user.ts`:

### Core Interfaces
- `UserProfile`: Basic profile information
- `UserGoal`: Health goals and physical stats
- `UserPreferences`: App and dietary preferences
- `UserCompleteProfile`: Combined view for easy access

### Utility Types
- `CreateUserGoalRequest`, `UpdateUserGoalRequest`: Request types
- `DailyTargets`: Calculated daily nutrition targets
- `ValidationResult`: Input validation responses
- `ServiceResponse<T>`: Consistent API response format

### Enums and Constants
- `GoalType`: 'lose_weight' | 'maintain' | 'build_muscle' | 'energy'
- `Gender`: 'male' | 'female' | 'other'
- `ActivityLevel`: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active'
- `DietaryRestriction`: Comprehensive list of dietary preferences
- Constants for activity multipliers, calorie adjustments, macro splits

## Services Layer

Located in `src/services/userService.ts`:

### CRUD Operations
- `createUserProfile()`, `updateUserProfile()`, `getUserProfile()`
- `createUserGoal()`, `updateUserGoals()`, `getUserGoals()`, `getActiveUserGoal()`
- `updateUserPreferences()`, `getUserPreferences()`

### Calculation Functions
- `calculateBMR()`: Mifflin-St Jeor equation
- `calculateTDEE()`: BMR * activity multiplier
- `calculateDailyTargets()`: Calorie and macro targets based on goals

### Utility Functions
- `convertWeight()`, `convertHeight()`: Unit conversions
- `validateUserGoal()`, `validateUserPreferences()`: Input validation

## React Hooks

### useUserProfile
```typescript
const {
  profile,
  completeProfile,
  loading,
  error,
  updating,
  refreshProfile,
  updateProfile,
  createProfile
} = useUserProfile();
```

### useUserGoals
```typescript
const {
  goals,
  activeGoal,
  dailyTargets,
  loading,
  creating,
  updating,
  createGoal,
  updateGoal,
  refreshCalculations
} = useUserGoals({
  loadAllGoals: false,
  loadDailyTargets: true
});
```

### useUserPreferences
```typescript
const {
  preferences,
  loading,
  updating,
  isDarkMode,
  isMetric,
  hasNotifications,
  updatePrefs,
  updateTheme,
  updateNotificationSettings
} = useUserPreferences();
```

## Onboarding Integration

Located in `src/services/onboardingIntegrationService.ts`:

### Features
- Maps onboarding data to user profile system
- Creates goals and preferences from onboarding responses
- Validates data completeness before integration
- Calculates recommended settings based on user selections

### Integration Hook
```typescript
const {
  integrating,
  error,
  result,
  integrateOnboarding,
  validateOnboarding
} = useOnboardingIntegration();

// Usage
const result = await integrateOnboarding({
  currentWeight: 70,
  height: 175,
  age: 30,
  gender: 'male',
  targetWeight: 65
});
```

## BMR and TDEE Calculations

### BMR (Basal Metabolic Rate)
Uses the Mifflin-St Jeor equation:
- **Male**: 10 × weight(kg) + 6.25 × height(cm) - 5 × age + 5
- **Female**: 10 × weight(kg) + 6.25 × height(cm) - 5 × age - 161
- **Other**: Average of male and female formulas

### TDEE (Total Daily Energy Expenditure)
BMR multiplied by activity factor:
- **Sedentary**: 1.2
- **Lightly Active**: 1.375
- **Moderately Active**: 1.55
- **Very Active**: 1.725

### Daily Targets
Based on TDEE and goal type:
- **Lose Weight**: 80% of TDEE (20% deficit)
- **Maintain**: 100% of TDEE
- **Build Muscle**: 110% of TDEE (10% surplus)
- **Energy**: 105% of TDEE (5% surplus)

### Macro Distribution
Default split (customizable):
- **Protein**: 25% of calories (4 cal/g)
- **Carbohydrates**: 45% of calories (4 cal/g)
- **Fats**: 30% of calories (9 cal/g)

## Security

- **Row Level Security (RLS)**: Enabled on all tables
- **User Isolation**: Users can only access their own data
- **Input Validation**: Comprehensive validation on all inputs
- **Error Handling**: Secure error messages without data leakage

## Usage Examples

### Creating a Complete User Profile
```typescript
import { useUserGoals, useUserPreferences } from '@/hooks';

const SetupUserProfile = () => {
  const { createGoal } = useUserGoals();
  const { updatePreferencesWithCalculatedTargets } = useUserPreferences();

  const handleSetupProfile = async () => {
    // 1. Create goal with physical stats
    const goalResult = await createGoal({
      goal_type: 'lose_weight',
      current_weight: 80,
      height: 175,
      age: 30,
      gender: 'male',
      activity_level: 'moderately_active',
      target_weight: 75
    });

    if (goalResult.success) {
      // 2. Update preferences with calculated targets
      await updatePreferencesWithCalculatedTargets({
        dietary_restrictions: ['vegetarian'],
        theme: 'dark',
        measurement_system: 'metric'
      });
    }
  };
};
```

### Updating Goals and Recalculating
```typescript
const UpdateGoals = () => {
  const { activeGoal, updateGoal, refreshCalculations } = useUserGoals();

  const handleWeightUpdate = async (newWeight: number) => {
    if (activeGoal) {
      await updateGoal(activeGoal.id, {
        current_weight: newWeight
      });

      // Refresh all calculations
      await refreshCalculations();
    }
  };
};
```

## File Structure

```
src/
├── types/
│   ├── user.ts           # Complete type definitions
│   └── index.ts          # Type exports
├── services/
│   ├── userService.ts    # Core CRUD and calculations
│   └── onboardingIntegrationService.ts
├── hooks/
│   ├── useUserProfile.ts
│   ├── useUserGoals.ts
│   ├── useUserPreferences.ts
│   └── useOnboardingIntegration.ts
└── supabase/
    └── user-profile-schema.sql  # Database schema
```

This system provides a complete foundation for managing user health profiles, goals, and preferences with proper validation, security, and integration capabilities.