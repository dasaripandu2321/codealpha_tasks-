export type SleepQuality = 'poor' | 'fair' | 'good' | 'deep';
export type SleepSource = 'manual' | 'sensor';

export interface SleepSession {
  id: string;
  userId: string;
  startTime: number;    // Unix ms
  endTime: number;
  durationMin: number;
  quality: SleepQuality;
  source: SleepSource;
  synced?: boolean;
}
