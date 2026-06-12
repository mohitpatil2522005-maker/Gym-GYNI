import { Request, Response } from "express";
import { WeightLog } from "../models/WeightLog";
import { FoodLog } from "../models/FoodLog";
import { User } from "../models/User";
import { asyncHandler } from "../utils/asyncHandler";

// Save a new weight log
export const addWeightLog = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId;
  const { weight, date, photoUrl } = req.body;

  const logDate = date ? new Date(date) : new Date();

  const newLog = await WeightLog.create({
    userId,
    weight,
    date: logDate,
    photoUrl,
  });

  // Also update current weight on the user profile if it's the latest
  const user = await User.findById(userId);
  if (user && user.healthProfile) {
    // If we want to keep current weight, we could store it there.
    // For now we just rely on WeightLog.
  }

  res.status(201).json({
    success: true,
    log: newLog,
  });
});

// Get historical weight logs
export const getWeightLogs = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId;
  
  const logs = await WeightLog.find({ userId }).sort({ date: 1 }); // Ascending for charts

  res.json({
    success: true,
    logs,
  });
});

// Calculate weekly averages from FoodLog
export const getWeeklyAverages = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId;
  
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const logs = await FoodLog.find({
    userId,
    date: { $gte: sevenDaysAgo, $lte: today },
  });

  // Aggregate by day
  const dailyStats: Record<string, { calories: number, protein: number, carbs: number, fat: number }> = {};
  
  // Initialize last 7 days
  for (let i = 0; i < 7; i++) {
    const d = new Date(sevenDaysAgo);
    d.setDate(sevenDaysAgo.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    dailyStats[dateStr] = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  }

  logs.forEach((log) => {
    const dateStr = new Date(log.date).toISOString().split("T")[0];
    if (dailyStats[dateStr]) {
      dailyStats[dateStr].calories += log.calories || 0;
      dailyStats[dateStr].protein += log.protein || 0;
      dailyStats[dateStr].carbs += log.carbs || 0;
      dailyStats[dateStr].fat += log.fat || 0;
    }
  });

  res.json({
    success: true,
    weeklyStats: dailyStats,
  });
});
