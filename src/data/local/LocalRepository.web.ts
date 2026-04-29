/**
 * Web stub for LocalRepository — SQLite not available in browsers.
 * Data lives only in Zustand store (in-memory) on web.
 */
import { UserActivity } from '../../core/interfaces/UserActivity';
import { HealthMetrics } from '../../core/interfaces/HealthMetrics';
import { SleepSession } from '../../core/interfaces/SleepSession';
import { Goal } from '../../core/interfaces/Goal';

export class LocalRepository {
  static async init(): Promise<void> {}
  static async insertActivity(_a: UserActivity): Promise<void> {}
  static async getActivitiesByDate(_userId: string, _date: string): Promise<UserActivity[]> { return []; }
  static async getUnsyncedActivities(): Promise<UserActivity[]> { return []; }
  static async markActivitySynced(_id: string): Promise<void> {}
  static async upsertMetrics(_m: HealthMetrics): Promise<void> {}
  static async getMetricsByDate(_userId: string, _date: string): Promise<HealthMetrics | null> { return null; }
  static async getUnsyncedMetrics(): Promise<HealthMetrics[]> { return []; }
  static async markMetricsSynced(_id: string): Promise<void> {}
  static async insertSleep(_s: SleepSession): Promise<void> {}
  static async getSleepByDate(_userId: string, _date: string): Promise<SleepSession[]> { return []; }
  static async upsertGoal(_g: Goal): Promise<void> {}
  static async getGoalByDate(_userId: string, _date: string): Promise<Goal | null> { return null; }
}
