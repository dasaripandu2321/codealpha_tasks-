import { useEffect } from 'react';
import { useStore } from '../store';
import { LocalRepository } from '../data/local/LocalRepository';
import { calcDailyWaterMl, calcDailyCalorieTarget } from '../core/engines/HealthCalculator';
import { v4 as uuid } from 'uuid';

/**
 * Loads today's goal from SQLite on mount.
 * Water and calorie targets are calculated from user body metrics.
 */
export function useGoalProgress() {
  const { user, setGoal } = useStore();

  useEffect(() => {
    if (!user) return;
    const today = new Date().toISOString().split('T')[0];

    LocalRepository.getGoalByDate(user.id, today).then((goal) => {
      if (goal) {
        setGoal(goal);
      } else {
        // Smart targets based on body metrics
        const waterTargetMl = user.weightKg
          ? calcDailyWaterMl(user.weightKg, 'moderate')
          : 2500;
        const caloriesTarget = (user.weightKg && user.heightCm)
          ? calcDailyCalorieTarget(user.weightKg, user.heightCm)
          : 500;

        const defaultGoal = {
          id: uuid(),
          userId: user.id,
          date: today,
          stepsTarget: 10000,
          caloriesTarget,
          waterTargetMl,
          sleepTargetMin: 480,
        };
        LocalRepository.upsertGoal(defaultGoal);
        setGoal(defaultGoal);
      }
    });
  }, [user?.id, user?.weightKg, user?.heightCm]);
}
