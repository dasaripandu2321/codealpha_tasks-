/**
 * Native SensorService — uses Expo Pedometer on iOS/Android.
 * The .web.ts sibling file handles the browser stub automatically.
 */
import { Pedometer } from 'expo-sensors';

export class SensorService {
  private static stepSubscription: ReturnType<typeof Pedometer.watchStepCount> | null = null;

  static async isAvailable(): Promise<boolean> {
    return Pedometer.isAvailableAsync();
  }

  static startStepTracking(onUpdate: (steps: number) => void): void {
    this.stepSubscription = Pedometer.watchStepCount((result) => {
      onUpdate(result.steps);
    });
  }

  static stopStepTracking(): void {
    this.stepSubscription?.remove();
    this.stepSubscription = null;
  }

  static async getStepsToday(): Promise<number> {
    const now = new Date();
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    try {
      const result = await Pedometer.getStepCountAsync(start, now);
      return result.steps;
    } catch {
      return 0;
    }
  }

  static async getHeartRate(): Promise<number | null> {
    return null;
  }
}
