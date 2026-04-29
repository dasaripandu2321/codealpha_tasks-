export type AchievementId =
  | 'first_workout'
  | 'streak_3'
  | 'streak_7'
  | 'streak_30'
  | 'water_goal'
  | 'step_goal'
  | 'sleep_goal'
  | 'calorie_goal'
  | 'weight_logged'
  | 'mood_logged';

export interface Achievement {
  id: AchievementId;
  title: string;
  description: string;
  icon: string;
  xp: number;
  unlockedAt?: number; // Unix ms, undefined = locked
}

export const ALL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_workout',  title: 'First Sweat',      description: 'Log your first workout',         icon: '🏋️', xp: 50,   unlockedAt: Date.now() }, // unlocked by default at Level 1
  { id: 'streak_3',       title: '3-Day Streak',      description: 'Work out 3 days in a row',       icon: '🔥', xp: 100 },
  { id: 'streak_7',       title: 'Week Warrior',      description: 'Work out 7 days in a row',       icon: '⚡', xp: 250 },
  { id: 'streak_30',      title: 'Iron Discipline',   description: '30-day workout streak',          icon: '💎', xp: 1000},
  { id: 'water_goal',     title: 'Hydration Hero',    description: 'Hit water goal 5 days',          icon: '💧', xp: 150 },
  { id: 'step_goal',      title: 'Step Master',       description: 'Hit step goal 5 days',           icon: '👟', xp: 150 },
  { id: 'sleep_goal',     title: 'Sleep Champion',    description: 'Hit sleep goal 3 nights',        icon: '🌙', xp: 100 },
  { id: 'calorie_goal',   title: 'Burn Machine',      description: 'Hit calorie goal 5 days',        icon: '🔥', xp: 150 },
  { id: 'weight_logged',  title: 'Scale Tracker',     description: 'Log weight 7 times',             icon: '⚖️', xp: 75  },
  { id: 'mood_logged',    title: 'Mind-Body Connect', description: 'Log mood 7 times',               icon: '🧠', xp: 75  },
];
