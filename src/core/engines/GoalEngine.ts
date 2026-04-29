import { Goal, GoalProgress } from '../interfaces/Goal';
import { HealthMetrics } from '../interfaces/HealthMetrics';
import { SleepSession } from '../interfaces/SleepSession';
import { UserActivity } from '../interfaces/UserActivity';

export class GoalEngine {
  static calculateProgress(
    goal: Goal,
    metrics: HealthMetrics,
    activities: UserActivity[],
    sleep: SleepSession[]
  ): GoalProgress {
    const totalCalories = activities.reduce((sum, a) => sum + a.caloriesKcal, 0);
    const totalSleepMin = sleep.reduce((sum, s) => sum + s.durationMin, 0);

    return {
      steps: this.pct(metrics.steps, goal.stepsTarget),
      calories: this.pct(totalCalories, goal.caloriesTarget),
      water: this.pct(metrics.waterMl, goal.waterTargetMl),
      sleep: this.pct(totalSleepMin, goal.sleepTargetMin),
    };
  }

  private static pct(actual: number, target: number): number {
    if (target <= 0) return 0;
    return Math.min(100, parseFloat(((actual / target) * 100).toFixed(1)));
  }
}
