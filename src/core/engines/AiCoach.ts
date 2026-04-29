/**
 * AI Workout Coach — generates a personalized daily workout plan
 * based on user metrics, recent activity, and recovery score.
 * Pure algorithmic (no external API needed).
 */
import { UserActivity } from '../interfaces/UserActivity';
import { User } from '../interfaces/User';

export interface WorkoutSuggestion {
  activity: string;
  durationMin: number;
  metValue: number;
  reason: string;
  intensity: 'low' | 'medium' | 'high';
}

const LOW_INTENSITY    = ['yoga', 'walking'];
const MEDIUM_INTENSITY = ['cycling', 'swimming', 'weightlifting'];
const HIGH_INTENSITY   = ['running', 'hiit', 'basketball', 'football'];

export class AiCoach {
  static generatePlan(
    user: User,
    recentActivities: UserActivity[],
    recoveryScore: number,
    goalType: 'weight_loss' | 'muscle_gain' | 'endurance' | 'general'
  ): WorkoutSuggestion[] {
    const usedTypes = new Set(recentActivities.slice(-3).map((a) => a.activityType));

    // Pick intensity tier based on recovery
    let pool: string[];
    if (recoveryScore < 40) {
      pool = LOW_INTENSITY;
    } else if (recoveryScore < 70) {
      pool = goalType === 'muscle_gain' ? MEDIUM_INTENSITY : [...LOW_INTENSITY, ...MEDIUM_INTENSITY];
    } else {
      pool = goalType === 'weight_loss' ? HIGH_INTENSITY
           : goalType === 'muscle_gain' ? MEDIUM_INTENSITY
           : goalType === 'endurance'   ? HIGH_INTENSITY
           : [...MEDIUM_INTENSITY, ...HIGH_INTENSITY];
    }

    // Avoid repeating last 3 activities
    const fresh = pool.filter((a) => !usedTypes.has(a));
    const candidates = fresh.length > 0 ? fresh : pool;

    // Pick 2–3 varied exercises
    const shuffled = candidates.sort(() => Math.random() - 0.5).slice(0, 3);

    const MET: Record<string, number> = {
      running: 9.8, cycling: 7.5, walking: 3.5, swimming: 6.0,
      yoga: 2.5, hiit: 8.0, weightlifting: 5.0,
      basketball: 6.5, football: 8.0,
    };

    const durationMap: Record<string, number> = {
      weight_loss: 45, muscle_gain: 50, endurance: 60, general: 35,
    };
    const baseDuration = durationMap[goalType];

    return shuffled.map((activity) => {
      const met = MET[activity] ?? 5;
      const intensity: 'low' | 'medium' | 'high' =
        met < 4 ? 'low' : met < 7 ? 'medium' : 'high';

      const reasons: Record<string, string> = {
        weight_loss: `High calorie burn (~${Math.round(met * (user.weightKg ?? 70) * (baseDuration / 60))} kcal)`,
        muscle_gain: 'Builds lean muscle with resistance load',
        endurance: 'Improves cardiovascular capacity',
        general: 'Balanced full-body benefit',
      };

      return {
        activity,
        durationMin: baseDuration,
        metValue: met,
        reason: reasons[goalType],
        intensity,
      };
    });
  }
}
