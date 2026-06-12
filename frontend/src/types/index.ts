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

export interface HealthProfile {
  age?: number;
  gender?: string;
  fitnessGoals?: FitnessGoal;
  medicalConditions: MedicalCondition[];
  startWeight?: number;
  goalWeight?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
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
