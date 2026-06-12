import { Request, Response } from "express";
import { Group } from "../models/Group";
import { asyncHandler } from "../utils/asyncHandler";
import mongoose from "mongoose";

// Get all public groups
export const getGroups = asyncHandler(async (req: Request, res: Response) => {
  const groups = await Group.find({ isPrivate: false });
  res.json({
    success: true,
    groups,
  });
});

// Join a group
export const joinGroup = asyncHandler(async (req: Request, res: Response) => {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const groupId = req.params.id;

  const group = await Group.findById(groupId);
  if (!group) {
    res.status(404);
    throw new Error("Group not found");
  }

  if (!group.members.includes(userId)) {
    group.members.push(userId);
    await group.save();
  }

  res.json({
    success: true,
    message: "Joined group successfully",
    group,
  });
});

// Setup dummy groups (if DB is empty)
export const seedGroups = asyncHandler(async (req: Request, res: Response) => {
  const count = await Group.countDocuments();
  if (count === 0) {
    await Group.insertMany([
      { name: "Fitness & Workouts", description: "Share your routines", category: "Fitness" },
      { name: "New Year's Resolutions", description: "Keep each other accountable", category: "General" },
      { name: "Muscle Gain & Bulking", description: "For those looking to get big", category: "Diet" },
      { name: "Weight Loss Support", description: "A safe space for cutting weight", category: "Diet" },
    ]);
  }
  res.json({ success: true });
});
