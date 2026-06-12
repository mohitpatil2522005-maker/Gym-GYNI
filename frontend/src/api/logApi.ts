import { api } from "./client";

export const logFood = async (data: {
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  healthScore: number;
  source: string;
  imageUrl?: string;
}) => {
  return api.post("/logs", data);
};

export const createManualFood = async (data: {
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  quantity: number;
  unit: string;
  healthScore: number;
  ingredients?: Array<{
    name: string;
    quantity: number;
    unit: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    sugar: number;
  }>;
}) => {
  return api.post("/logs", { ...data, source: "manual" });
};

export const getDailyLogs = async (date?: string) => {
  const query = date ? `?date=${date}` : "";
  return api.get(`/logs/daily${query}`);
};
