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
  const res = await api.post("/logs", data);
  return res.data;
};

export const getDailyLogs = async () => {
  const res = await api.get("/logs/daily");
  return res.data;
};
