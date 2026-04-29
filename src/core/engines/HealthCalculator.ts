/**
 * Smart health calculators based on user body metrics.
 */

/** Daily water intake in ml based on weight + activity level */
export function calcDailyWaterMl(weightKg: number, activityLevel: 'low' | 'moderate' | 'high' = 'moderate'): number {
  const base = weightKg * 35; // 35ml per kg baseline
  const bonus = activityLevel === 'low' ? 0 : activityLevel === 'moderate' ? 350 : 700;
  return Math.round(base + bonus);
}

/** BMI calculation */
export function calcBMI(weightKg: number, heightCm: number): number {
  const h = heightCm / 100;
  return parseFloat((weightKg / (h * h)).toFixed(1));
}

/** BMI category */
export function bmiCategory(bmi: number): { label: string; color: string } {
  if (bmi < 18.5) return { label: 'Underweight', color: '#4CC9F0' };
  if (bmi < 25)   return { label: 'Normal',      color: '#06D6A0' };
  if (bmi < 30)   return { label: 'Overweight',  color: '#FFD166' };
  return              { label: 'Obese',          color: '#FF6B9D' };
}

/** Calories burned walking based on steps + weight */
export function caloriesFromSteps(steps: number, weightKg: number): number {
  // ~0.04 kcal per step per kg / 70 (normalized)
  return parseFloat(((steps * weightKg * 0.0005)).toFixed(1));
}

/** Daily calorie burn target based on weight, height, age, gender */
export function calcDailyCalorieTarget(
  weightKg: number,
  heightCm: number,
  ageYears: number = 25,
  gender: 'male' | 'female' = 'male'
): number {
  // Mifflin-St Jeor BMR
  const bmr = gender === 'male'
    ? 10 * weightKg + 6.25 * heightCm - 5 * ageYears + 5
    : 10 * weightKg + 6.25 * heightCm - 5 * ageYears - 161;
  // Moderate activity multiplier
  return Math.round(bmr * 0.3); // 30% of BMR as exercise target
}

/** Heart rate zones based on age */
export function heartRateZones(ageYears: number = 25) {
  const max = 220 - ageYears;
  return {
    max,
    fat:     { min: Math.round(max * 0.50), max: Math.round(max * 0.60), label: 'Fat Burn',   color: '#4CC9F0' },
    cardio:  { min: Math.round(max * 0.60), max: Math.round(max * 0.70), label: 'Cardio',     color: '#06D6A0' },
    peak:    { min: Math.round(max * 0.70), max: Math.round(max * 0.85), label: 'Peak',       color: '#FFD166' },
    extreme: { min: Math.round(max * 0.85), max,                          label: 'Extreme',   color: '#FF6B9D' },
  };
}

/** Get current HR zone */
export function getHRZone(hr: number, ageYears: number = 25) {
  const zones = heartRateZones(ageYears);
  if (hr >= zones.extreme.min) return zones.extreme;
  if (hr >= zones.peak.min)    return zones.peak;
  if (hr >= zones.cardio.min)  return zones.cardio;
  if (hr >= zones.fat.min)     return zones.fat;
  return { label: 'Rest', color: '#a0a0c0' };
}
