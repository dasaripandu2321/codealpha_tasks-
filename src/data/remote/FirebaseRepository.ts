/**
 * Firebase Firestore remote repository.
 * Handles cloud sync for activities, metrics, and sleep sessions.
 * Replace the stub implementations with real Firestore calls once
 * @react-native-firebase is configured with google-services.json.
 */

import { UserActivity } from '../../core/interfaces/UserActivity';
import { HealthMetrics } from '../../core/interfaces/HealthMetrics';
import { SleepSession } from '../../core/interfaces/SleepSession';

// Stub — swap with: import firestore from '@react-native-firebase/firestore';
const firestore = {
  collection: (_: string) => ({
    doc: (_id: string) => ({
      set: async (_data: any) => {},
    }),
  }),
};

export class FirebaseRepository {
  static async pushActivity(a: UserActivity): Promise<void> {
    await firestore.collection('activities').doc(a.id).set({
      userId: a.userId, source: a.source, activityType: a.activityType,
      metValue: a.metValue, durationMin: a.durationMin,
      caloriesKcal: a.caloriesKcal, recordedAt: a.recordedAt,
    });
  }

  static async pushMetrics(m: HealthMetrics): Promise<void> {
    await firestore
      .collection(`healthMetrics/${m.userId}/daily`)
      .doc(m.date)
      .set({
        weightKg: m.weightKg, bmi: m.bmi, waterMl: m.waterMl,
        steps: m.steps, heartRate: m.heartRate, source: m.source,
        updatedAt: Date.now(),
      });
  }

  static async pushSleep(s: SleepSession): Promise<void> {
    await firestore.collection('sleepSessions').doc(s.id).set({
      userId: s.userId, startTime: s.startTime, endTime: s.endTime,
      durationMin: s.durationMin, quality: s.quality, source: s.source,
    });
  }
}
