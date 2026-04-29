export type ActivitySource = 'manual' | 'sensor';

export interface UserActivity {
  id: string;
  userId: string;
  source: ActivitySource;
  activityType: string;   // e.g. 'running', 'cycling', 'yoga'
  metValue: number;       // MET coefficient
  durationMin: number;
  caloriesKcal: number;   // MET × weightKg × (durationMin / 60)
  recordedAt: number;     // Unix ms
  synced?: boolean;
}
