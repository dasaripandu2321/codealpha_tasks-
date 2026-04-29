export type MetricSource = 'manual' | 'sensor' | 'merged';

export interface HealthMetrics {
  id: string;
  userId: string;
  date: string;         // YYYY-MM-DD
  weightKg?: number;
  bmi?: number;
  waterMl: number;
  steps: number;
  heartRate?: number;
  source: MetricSource;
  synced?: boolean;
}
