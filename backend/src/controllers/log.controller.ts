import { Request, Response } from "express";
import { FoodLog } from "../models/FoodLog";
import { asyncHandler } from "../utils/asyncHandler";

// Get today's logs for a user
export const getDailyLogs = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId;
  
  // Get start and end of today
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const logs = await FoodLog.find({
    userId,
    date: { $gte: startOfDay, $lte: endOfDay },
  }).sort({ date: -1 });

  res.json({
    success: true,
    logs,
  });
});

// Add a new food log
export const addLog = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId;
  const { foodName, calories, protein, carbs, fat, fiber, healthScore, source, imageUrl } = req.body;

  const newLog = await FoodLog.create({
    userId,
    foodName,
    calories,
    protein,
    carbs,
    fat,
    fiber,
    healthScore,
    source,
    imageUrl
  });

  res.status(201).json({
    success: true,
    log: newLog,
  });
});
