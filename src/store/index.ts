import { create } from 'zustand';
import { UserActivity } from '../core/interfaces/UserActivity';
import { HealthMetrics } from '../core/interfaces/HealthMetrics';
import { SleepSession } from '../core/interfaces/SleepSession';
import { Goal, GoalProgress } from '../core/interfaces/Goal';
import { User } from '../core/interfaces/User';
import { MoodLog } from '../core/interfaces/MoodLog';
import { Achievement, ALL_ACHIEVEMENTS, AchievementId } from '../core/interfaces/Achievement';
import { GoalEngine } from '../core/engines/GoalEngine';

interface AuraFitState {
  user: User | null;
  metrics: HealthMetrics | null;
  activities: UserActivity[];
  sleep: SleepSession[];
  goal: Goal | null;
  progress: GoalProgress;
  moodLogs: MoodLog[];
  achievements: Achievement[];
  xp: number;
  streak: number;
  goalType: 'weight_loss' | 'muscle_gain' | 'endurance' | 'general';

  // Live tracking
  liveSteps: number;
  isTracking: boolean;
  sessionCalories: number;
  sessionDurationSec: number;

  setUser: (user: User) => void;
  setMetrics: (m: HealthMetrics) => void;
  addActivity: (a: UserActivity) => void;
  addSleep: (s: SleepSession) => void;
  setGoal: (g: Goal) => void;
  updateProgress: () => void;
  addMoodLog: (m: MoodLog) => void;
  unlockAchievement: (id: AchievementId) => void;
  setStreak: (n: number) => void;
  setGoalType: (t: AuraFitState['goalType']) => void;
  setLiveSteps: (steps: number) => void;
  setIsTracking: (v: boolean) => void;
  setSessionCalories: (v: number) => void;
  setSessionDuration: (v: number) => void;
}

const defaultProgress: GoalProgress = { steps: 0, calories: 0, water: 0, sleep: 0 };

export const useStore = create<AuraFitState>((set, get) => ({
  user: null,
  metrics: null,
  activities: [],
  sleep: [],
  goal: null,
  progress: defaultProgress,
  moodLogs: [],
  achievements: ALL_ACHIEVEMENTS,
  xp: 50,  // starts at 50 from first_workout achievement
  streak: 0,
  goalType: 'general',
  liveSteps: 0,
  isTracking: false,
  sessionCalories: 0,
  sessionDurationSec: 0,

  setUser: (user) => set({ user }),

  setMetrics: (metrics) => {
    set({ metrics });
    get().updateProgress();
  },

  addActivity: (activity) => {
    set((s) => ({ activities: [...s.activities, activity] }));
    get().updateProgress();
    if (get().activities.length === 1) get().unlockAchievement('first_workout');
  },

  addSleep: (session) => {
    set((s) => ({ sleep: [...s.sleep, session] }));
    get().updateProgress();
  },

  setGoal: (goal) => {
    set({ goal });
    get().updateProgress();
  },

  updateProgress: () => {
    const { goal, metrics, activities, sleep } = get();
    if (!goal || !metrics) return;
    const progress = GoalEngine.calculateProgress(goal, metrics, activities, sleep);
    set({ progress });
  },

  addMoodLog: (log) => {
    set((s) => ({ moodLogs: [...s.moodLogs, log] }));
    if (get().moodLogs.length >= 7) get().unlockAchievement('mood_logged');
  },

  unlockAchievement: (id) => {
    const already = get().achievements.find((a) => a.id === id)?.unlockedAt;
    if (already) return;
    set((s) => ({
      achievements: s.achievements.map((a) =>
        a.id === id ? { ...a, unlockedAt: Date.now() } : a
      ),
      xp: s.xp + (s.achievements.find((a) => a.id === id)?.xp ?? 0),
    }));
  },

  setStreak: (streak) => {
    set({ streak });
    if (streak >= 3)  get().unlockAchievement('streak_3');
    if (streak >= 7)  get().unlockAchievement('streak_7');
    if (streak >= 30) get().unlockAchievement('streak_30');
  },

  setGoalType: (goalType) => set({ goalType }),
  setLiveSteps: (liveSteps) => set({ liveSteps }),
  setIsTracking: (isTracking) => set({ isTracking }),
  setSessionCalories: (sessionCalories) => set({ sessionCalories }),
  setSessionDuration: (sessionDurationSec) => set({ sessionDurationSec }),
}));
