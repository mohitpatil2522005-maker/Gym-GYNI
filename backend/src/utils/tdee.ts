import { IHealthProfile, FitnessGoal, ActivityLevel } from "../models/User";

export interface TdeeGoals {
  bmr: number;
  tdee: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
};

/**
 * Calculate BMR using the Mifflin-St Jeor equation.
 * For non-binary / "Prefer not to say", we average the male & female formulas.
 */
function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: string
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;

  const g = gender.toLowerCase();
  if (g === "male") return base + 5;
  if (g === "female") return base - 161;
  // Non-binary / other: average of both
  return (base + 5 + (base - 161)) / 2;
}

/**
 * Compute daily calorie & macro goals from a user's health profile.
 * Returns null if the profile is incomplete (missing height/weight/age/gender).
 */
export function computeTdeeGoals(profile: IHealthProfile): TdeeGoals | null {
  const { age, gender, height, weight, activityLevel, fitnessGoals } = profile;

  if (!age || !gender || !height || !weight) return null;

  const bmr = calculateBMR(weight, height, age, gender);
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel ?? "sedentary"];
  const tdee = Math.round(bmr * multiplier);

  // Goal-based calorie adjustment
  const goal: FitnessGoal = fitnessGoals ?? "Maintenance";
  let calories: number;
  switch (goal) {
    case "Weight Loss":
      calories = tdee - 500;
      break;
    case "Muscle Gain":
      calories = tdee + 300;
      break;
    default:
      calories = tdee;
  }
  calories = Math.max(1200, Math.round(calories)); // floor at 1200 for safety

  // Macro split
  const proteinPerKg =
    goal === "Muscle Gain" ? 2.0 : goal === "Weight Loss" ? 1.8 : 1.6;
  const protein = Math.round(weight * proteinPerKg);
  const fatCalories = calories * 0.25;
  const fat = Math.round(fatCalories / 9);
  const remainingCalories = calories - protein * 4 - fat * 9;
  const carbs = Math.max(0, Math.round(remainingCalories / 4));

  return { bmr: Math.round(bmr), tdee, calories, protein, carbs, fat };
}
