import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Types
export interface MealItem {
  id: string;
  name: string;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  loggedAt: string;
  userId: string;
}

export interface DailySummary {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  water: number;
  date: string;
}

export interface UserTargets {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  water: number;
}

export interface MealsByType {
  breakfast: MealItem[];
  lunch: MealItem[];
  dinner: MealItem[];
  snacks: MealItem[];
}

export interface DashboardState {
  // Core data
  dailySummary: DailySummary | null;
  meals: MealsByType;
  userTargets: UserTargets | null;
  streak: number;
  currentDate: string;

  // UI states
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  lastFetchTime: number | null;

  // Cache
  cachedData: Record<string, any>;

  // Actions
  setLoading: (loading: boolean) => void;
  setRefreshing: (refreshing: boolean) => void;
  setError: (error: string | null) => void;
  setDailySummary: (summary: DailySummary) => void;
  setMeals: (meals: MealsByType) => void;
  setUserTargets: (targets: UserTargets) => void;
  setStreak: (streak: number) => void;
  setCurrentDate: (date: string) => void;

  // Data operations
  fetchDashboardData: (userId: string, date?: string) => Promise<void>;
  refreshDashboard: (userId: string) => Promise<void>;
  updateMealItem: (mealType: keyof MealsByType, item: MealItem) => void;
  deleteMealItem: (mealType: keyof MealsByType, itemId: string) => void;
  addMealItem: (mealType: keyof MealsByType, item: MealItem) => void;
  logWater: (amount?: number) => void;

  // Cache operations
  setCachedData: (key: string, data: any) => void;
  getCachedData: (key: string) => any;
  clearCache: () => void;

  // Utility
  reset: () => void;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const STORAGE_KEY = 'dashboard_cache';

const initialState = {
  dailySummary: null,
  meals: {
    breakfast: [],
    lunch: [],
    dinner: [],
    snacks: [],
  },
  userTargets: null,
  streak: 0,
  currentDate: new Date().toISOString().split('T')[0],
  loading: false,
  refreshing: false,
  error: null,
  lastFetchTime: null,
  cachedData: {},
};

export const useDashboardStore = create<DashboardState>()(
  subscribeWithSelector((set, get) => ({
    ...initialState,

    // Basic setters
    setLoading: (loading) => set({ loading }),
    setRefreshing: (refreshing) => set({ refreshing }),
    setError: (error) => set({ error }),
    setDailySummary: (dailySummary) => set({ dailySummary }),
    setMeals: (meals) => set({ meals }),
    setUserTargets: (userTargets) => set({ userTargets }),
    setStreak: (streak) => set({ streak }),
    setCurrentDate: (currentDate) => set({ currentDate }),

    // Fetch dashboard data
    fetchDashboardData: async (userId: string, date?: string) => {
      const targetDate = date || new Date().toISOString().split('T')[0];
      const cacheKey = `dashboard_${userId}_${targetDate}`;
      const cached = get().getCachedData(cacheKey);

      // Return cached data if still valid
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        set({
          dailySummary: cached.dailySummary,
          meals: cached.meals,
          userTargets: cached.userTargets,
          streak: cached.streak,
          loading: false,
          error: null,
          lastFetchTime: cached.timestamp,
        });
        return;
      }

      try {
        set({ loading: true, error: null });

        // Import services here to avoid circular dependencies
        const { getDailySummary, getUserTargets, getStreak } = await import('@/services/dashboardService');

        // Fetch all data in parallel
        const [dailySummary, userTargets, streak] = await Promise.all([
          getDailySummary(userId, targetDate),
          getUserTargets(userId),
          getStreak(userId),
        ]);

        const timestamp = Date.now();

        // Update state
        set({
          dailySummary: dailySummary.data,
          meals: dailySummary.data?.meals || initialState.meals,
          userTargets: userTargets.data,
          streak: streak.data || 0,
          loading: false,
          error: null,
          lastFetchTime: timestamp,
          currentDate: targetDate,
        });

        // Cache the data
        get().setCachedData(cacheKey, {
          dailySummary: dailySummary.data,
          meals: dailySummary.data?.meals || initialState.meals,
          userTargets: userTargets.data,
          streak: streak.data || 0,
          timestamp,
        });

      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        set({
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to load dashboard data',
        });
      }
    },

    // Refresh dashboard
    refreshDashboard: async (userId: string) => {
      const targetDate = get().currentDate;
      const cacheKey = `dashboard_${userId}_${targetDate}`;

      try {
        set({ refreshing: true, error: null });

        // Clear cache for fresh data
        get().setCachedData(cacheKey, null);

        // Fetch fresh data
        await get().fetchDashboardData(userId, targetDate);

        set({ refreshing: false });
      } catch (error) {
        console.error('Failed to refresh dashboard:', error);
        set({
          refreshing: false,
          error: error instanceof Error ? error.message : 'Failed to refresh dashboard',
        });
      }
    },

    // Update meal item
    updateMealItem: (mealType, updatedItem) => {
      const currentMeals = get().meals;
      const updatedMeals = {
        ...currentMeals,
        [mealType]: currentMeals[mealType].map(item =>
          item.id === updatedItem.id ? updatedItem : item
        ),
      };

      set({ meals: updatedMeals });
      get().recalculateDailySummary();
    },

    // Delete meal item
    deleteMealItem: (mealType, itemId) => {
      const currentMeals = get().meals;
      const updatedMeals = {
        ...currentMeals,
        [mealType]: currentMeals[mealType].filter(item => item.id !== itemId),
      };

      set({ meals: updatedMeals });
      get().recalculateDailySummary();
    },

    // Add meal item
    addMealItem: (mealType, newItem) => {
      const currentMeals = get().meals;
      const updatedMeals = {
        ...currentMeals,
        [mealType]: [...currentMeals[mealType], newItem],
      };

      set({ meals: updatedMeals });
      get().recalculateDailySummary();
    },

    // Log water intake
    logWater: (amount = 1) => {
      const currentSummary = get().dailySummary;
      const userTargets = get().userTargets;

      if (!currentSummary || !userTargets) return;

      const newWaterAmount = Math.min(
        currentSummary.water + amount,
        userTargets.water
      );

      const updatedSummary = {
        ...currentSummary,
        water: newWaterAmount,
      };

      set({ dailySummary: updatedSummary });

      // Optimistically update cache
      const userId = 'current'; // This would come from auth context
      const cacheKey = `dashboard_${userId}_${get().currentDate}`;
      const cached = get().getCachedData(cacheKey);
      if (cached) {
        get().setCachedData(cacheKey, {
          ...cached,
          dailySummary: updatedSummary,
        });
      }
    },

    // Recalculate daily summary from meals
    recalculateDailySummary: () => {
      const meals = get().meals;
      const currentSummary = get().dailySummary;

      if (!currentSummary) return;

      const allMeals = [
        ...meals.breakfast,
        ...meals.lunch,
        ...meals.dinner,
        ...meals.snacks,
      ];

      const totals = allMeals.reduce(
        (acc, meal) => ({
          calories: acc.calories + meal.calories,
          protein: acc.protein + meal.protein,
          carbs: acc.carbs + meal.carbs,
          fats: acc.fats + meal.fats,
        }),
        { calories: 0, protein: 0, carbs: 0, fats: 0 }
      );

      const updatedSummary = {
        ...currentSummary,
        ...totals,
      };

      set({ dailySummary: updatedSummary });
    },

    // Cache operations
    setCachedData: (key, data) => {
      const cachedData = { ...get().cachedData, [key]: data };
      set({ cachedData });

      // Persist to AsyncStorage
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cachedData)).catch(
        console.error
      );
    },

    getCachedData: (key) => {
      return get().cachedData[key] || null;
    },

    clearCache: () => {
      set({ cachedData: {} });
      AsyncStorage.removeItem(STORAGE_KEY).catch(console.error);
    },

    // Reset store
    reset: () => {
      set(initialState);
    },
  }))
);

// Load cached data on app start
AsyncStorage.getItem(STORAGE_KEY)
  .then((cached) => {
    if (cached) {
      const parsedCache = JSON.parse(cached);
      useDashboardStore.setState({ cachedData: parsedCache });
    }
  })
  .catch(console.error);

// Subscribe to changes for debugging in development
if (__DEV__) {
  useDashboardStore.subscribe(
    (state) => state.error,
    (error) => {
      if (error) {
        console.warn('Dashboard Store Error:', error);
      }
    }
  );
}

export default useDashboardStore;