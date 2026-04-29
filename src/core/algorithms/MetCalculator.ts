/**
 * MET (Metabolic Equivalent of Task) calorie calculator.
 * Formula: Calories = MET × weightKg × (durationMin / 60)
 */

export const MET_VALUES: Record<string, number> = {
  running: 9.8,
  cycling: 7.5,
  walking: 3.5,
  swimming: 6.0,
  yoga: 2.5,
  hiit: 8.0,
  weightlifting: 5.0,
  basketball: 6.5,
  football: 8.0,
  rest: 1.0,
};

export function getMetValue(activityType: string): number {
  return MET_VALUES[activityType.toLowerCase()] ?? 4.0; // default moderate activity
}

export function calculateCalories(
  metValue: number,
  weightKg: number,
  durationMin: number
): number {
  return parseFloat((metValue * weightKg * (durationMin / 60)).toFixed(1));
}
