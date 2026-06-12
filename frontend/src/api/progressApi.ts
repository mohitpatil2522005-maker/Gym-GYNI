import { api } from "./client";

export const getWeightLogs = async () => {
  return api.get("/progress/weight");
};

export const addWeightLog = async (data: { weight: number; date?: string; photoUrl?: string }) => {
  return api.post("/progress/weight", data);
};

export const getWeeklyAverages = async () => {
  return api.get("/progress/weekly-averages");
};
