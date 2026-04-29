/**
 * Web stub for SensorService — pedometer not available in browsers.
 */
export class SensorService {
  static async isAvailable(): Promise<boolean> { return false; }
  static startStepTracking(_onUpdate: (steps: number) => void): void {}
  static stopStepTracking(): void {}
  static async getStepsToday(): Promise<number> { return 0; }
  static async getHeartRate(): Promise<number | null> { return null; }
}
