import { Request, Response } from "express";
import { FoodLog } from "../models/FoodLog";
import { User } from "../models/User";
import { asyncHandler } from "../utils/asyncHandler";

// Get today's logs for a user
export const getDailyLogs = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId;
  const dateParam = req.query.date as string;
  const targetDate = dateParam ? new Date(dateParam) : new Date();

  // Get start and end of the target day
  const startOfDay = new Date(targetDate);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(targetDate);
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
  const { foodName, calories, protein, carbs, fat, fiber, sugar, quantity, unit, healthScore, source, imageUrl, ingredients } = req.body;

  const newLog = await FoodLog.create({
    userId,
    foodName,
    calories,
    protein,
    carbs,
    fat,
    fiber,
    sugar,
    quantity,
    unit,
    healthScore,
    source,
    imageUrl,
    ingredients,
  });

  const user = await User.findById(userId);
  if (user) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastLogDate = user.lastLogDate ? new Date(user.lastLogDate) : null;
    if (lastLogDate) {
      lastLogDate.setHours(0, 0, 0, 0);
      const diffTime = today.getTime() - lastLogDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)); 
      
      if (diffDays === 1) {
        user.streakCount = (user.streakCount || 0) + 1;
      } else if (diffDays > 1) {
        user.streakCount = 1;
      }
    } else {
      user.streakCount = 1;
    }
    user.lastLogDate = new Date();
    await user.save();
  }

  res.status(201).json({
    success: true,
    log: newLog,
  });
});
