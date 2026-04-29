import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES } from './schema';
import { UserActivity } from '../../core/interfaces/UserActivity';
import { HealthMetrics } from '../../core/interfaces/HealthMetrics';
import { SleepSession } from '../../core/interfaces/SleepSession';
import { Goal } from '../../core/interfaces/Goal';

const db = SQLite.openDatabaseSync('aurafit.db');

export class LocalRepository {
  static async init() {
    await db.execAsync(CREATE_TABLES);
  }

  static async insertActivity(a: UserActivity): Promise<void> {
    await db.runAsync(
      `INSERT OR REPLACE INTO activities
        (id, user_id, source, activity_type, met_value, duration_min, calories_kcal, recorded_at, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [a.id, a.userId, a.source, a.activityType, a.metValue, a.durationMin, a.caloriesKcal, a.recordedAt]
    );
  }

  static async getActivitiesByDate(userId: string, date: string): Promise<UserActivity[]> {
    const start = new Date(date).setHours(0, 0, 0, 0);
    const end = new Date(date).setHours(23, 59, 59, 999);
    const rows = await db.getAllAsync<any>(
      `SELECT * FROM activities WHERE user_id = ? AND recorded_at BETWEEN ? AND ?`,
      [userId, start, end]
    );
    return rows.map(mapActivity);
  }

  static async getUnsyncedActivities(): Promise<UserActivity[]> {
    const rows = await db.getAllAsync<any>(`SELECT * FROM activities WHERE synced = 0`);
    return rows.map(mapActivity);
  }

  static async markActivitySynced(id: string): Promise<void> {
    await db.runAsync(`UPDATE activities SET synced = 1 WHERE id = ?`, [id]);
  }

  static async upsertMetrics(m: HealthMetrics): Promise<void> {
    await db.runAsync(
      `INSERT OR REPLACE INTO health_metrics
        (id, user_id, date, weight_kg, bmi, water_ml, steps, heart_rate, source, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [m.id, m.userId, m.date, m.weightKg ?? null, m.bmi ?? null, m.waterMl, m.steps, m.heartRate ?? null, m.source]
    );
  }

  static async getMetricsByDate(userId: string, date: string): Promise<HealthMetrics | null> {
    const row = await db.getFirstAsync<any>(
      `SELECT * FROM health_metrics WHERE user_id = ? AND date = ?`,
      [userId, date]
    );
    return row ? mapMetrics(row) : null;
  }

  static async getUnsyncedMetrics(): Promise<HealthMetrics[]> {
    const rows = await db.getAllAsync<any>(`SELECT * FROM health_metrics WHERE synced = 0`);
    return rows.map(mapMetrics);
  }

  static async markMetricsSynced(id: string): Promise<void> {
    await db.runAsync(`UPDATE health_metrics SET synced = 1 WHERE id = ?`, [id]);
  }

  static async insertSleep(s: SleepSession): Promise<void> {
    await db.runAsync(
      `INSERT OR REPLACE INTO sleep_sessions
        (id, user_id, start_time, end_time, duration_min, quality, source, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
      [s.id, s.userId, s.startTime, s.endTime, s.durationMin, s.quality, s.source]
    );
  }

  static async getSleepByDate(userId: string, date: string): Promise<SleepSession[]> {
    const start = new Date(date).setHours(0, 0, 0, 0);
    const end = new Date(date).setHours(23, 59, 59, 999);
    const rows = await db.getAllAsync<any>(
      `SELECT * FROM sleep_sessions WHERE user_id = ? AND start_time BETWEEN ? AND ?`,
      [userId, start, end]
    );
    return rows.map(mapSleep);
  }

  static async upsertGoal(g: Goal): Promise<void> {
    await db.runAsync(
      `INSERT OR REPLACE INTO goals
        (id, user_id, date, steps_target, calories_target, water_target_ml, sleep_target_min)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [g.id, g.userId, g.date, g.stepsTarget, g.caloriesTarget, g.waterTargetMl, g.sleepTargetMin]
    );
  }

  static async getGoalByDate(userId: string, date: string): Promise<Goal | null> {
    const row = await db.getFirstAsync<any>(
      `SELECT * FROM goals WHERE user_id = ? AND date = ?`,
      [userId, date]
    );
    return row ? mapGoal(row) : null;
  }
}

function mapActivity(r: any): UserActivity {
  return { id: r.id, userId: r.user_id, source: r.source, activityType: r.activity_type, metValue: r.met_value, durationMin: r.duration_min, caloriesKcal: r.calories_kcal, recordedAt: r.recorded_at, synced: r.synced === 1 };
}
function mapMetrics(r: any): HealthMetrics {
  return { id: r.id, userId: r.user_id, date: r.date, weightKg: r.weight_kg, bmi: r.bmi, waterMl: r.water_ml, steps: r.steps, heartRate: r.heart_rate, source: r.source, synced: r.synced === 1 };
}
function mapSleep(r: any): SleepSession {
  return { id: r.id, userId: r.user_id, startTime: r.start_time, endTime: r.end_time, durationMin: r.duration_min, quality: r.quality, source: r.source, synced: r.synced === 1 };
}
function mapGoal(r: any): Goal {
  return { id: r.id, userId: r.user_id, date: r.date, stepsTarget: r.steps_target, caloriesTarget: r.calories_target, waterTargetMl: r.water_target_ml, sleepTargetMin: r.sleep_target_min };
}
