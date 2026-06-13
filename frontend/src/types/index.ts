export const FITNESS_GOALS = [
  "Weight Loss",
  "Muscle Gain",
  "Maintenance",
] as const;

export const MEDICAL_CONDITIONS = [
  "Diabetes",
  "High Blood Pressure",
  "High Cholesterol",
] as const;

export type FitnessGoal = (typeof FITNESS_GOALS)[number];
export type MedicalCondition = (typeof MEDICAL_CONDITIONS)[number];
export type ActivityLevel = "sedentary" | "lightly_active" | "moderately_active" | "very_active";

export const ACTIVITY_LEVELS: { value: ActivityLevel; label: string }[] = [
  { value: "sedentary", label: "Sedentary — little to no exercise" },
  { value: "lightly_active", label: "Lightly active — 1–3 days/week" },
  { value: "moderately_active", label: "Moderately active — 3–5 days/week" },
  { value: "very_active", label: "Very active — 6–7 days/week" },
];

export interface HealthProfile {
  age?: number;
  gender?: string;
  height?: number;
  weight?: number;
  activityLevel?: ActivityLevel;
  fitnessGoals?: FitnessGoal;
  medicalConditions: MedicalCondition[];
  startWeight?: number;
  goalWeight?: number;
}

export interface TdeeGoals {
  bmr: number;
  tdee: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  profilePicture?: string;
  healthProfile: HealthProfile;
  streakCount?: number;
  lastLogDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export interface ApiError {
  success: false;
  message: string;
}

export interface FoodScanResult {
  foodName: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  servingSize: string;
  healthScore: number;
  recommendation: string;
  warnings: string[];
  mode: "ai" | "demo";
}

export interface FoodScanResponse {
  success: boolean;
  message: string;
  scan: FoodScanResult;
}
