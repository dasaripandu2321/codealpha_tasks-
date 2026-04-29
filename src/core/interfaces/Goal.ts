export interface Goal {
  id: string;
  userId: string;
  date: string;               // YYYY-MM-DD
  stepsTarget: number;
  caloriesTarget: number;
  waterTargetMl: number;
  sleepTargetMin: number;
}

export interface GoalProgress {
  steps: number;       // 0–100
  calories: number;
  water: number;
  sleep: number;
}
