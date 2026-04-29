/**
 * Smart Recovery Score (0–100).
 * Factors: sleep quality/duration, workout intensity (MET × duration), streak length.
 * Score < 40 = overtraining warning. 40–70 = moderate. 70+ = ready to train.
 */
import { SleepSession } from '../interfaces/SleepSession';
import { UserActivity } from '../interfaces/UserActivity';

const QUALITY_SCORE: Record<string, number> = { deep: 100, good: 75, fair: 45, poor: 20 };

export class RecoveryEngine {
  static calculate(
    recentSleep: SleepSession[],
    last3DaysActivities: UserActivity[],
    streakDays: number
  ): { score: number; status: string; tip: string } {
    // Sleep factor (0–100)
    const avgSleepMin = recentSleep.length
      ? recentSleep.reduce((s, sl) => s + sl.durationMin, 0) / recentSleep.length
      : 0;
    const avgQuality = recentSleep.length
      ? recentSleep.reduce((s, sl) => s + (QUALITY_SCORE[sl.quality] ?? 50), 0) / recentSleep.length
      : 50;
    const sleepFactor = Math.min(100, (avgSleepMin / 480) * 60 + avgQuality * 0.4);

    // Workout load factor (higher load = lower recovery)
    const totalLoad = last3DaysActivities.reduce(
      (s, a) => s + a.metValue * a.durationMin, 0
    );
    const loadPenalty = Math.min(40, totalLoad / 30);

    // Streak bonus (consistency is good, but cap it)
    const streakBonus = Math.min(10, streakDays * 0.5);

    const score = Math.max(0, Math.min(100, sleepFactor - loadPenalty + streakBonus));
    const rounded = Math.round(score);

    let status: string;
    let tip: string;
    if (rounded >= 70) {
      status = 'Ready';
      tip = 'Your body is well-recovered. Push hard today!';
    } else if (rounded >= 40) {
      status = 'Moderate';
      tip = 'Consider a lighter session or active recovery today.';
    } else {
      status = 'Overloaded';
      tip = 'Rest day recommended. Prioritize sleep and hydration.';
    }

    return { score: rounded, status, tip };
  }
}
