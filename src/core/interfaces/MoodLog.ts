export type MoodLevel = 1 | 2 | 3 | 4 | 5;
export type EnergyLevel = 1 | 2 | 3 | 4 | 5;

export interface MoodLog {
  id: string;
  userId: string;
  date: string;         // YYYY-MM-DD
  mood: MoodLevel;      // 1=terrible 5=amazing
  energy: EnergyLevel;
  note?: string;
  recordedAt: number;
}
