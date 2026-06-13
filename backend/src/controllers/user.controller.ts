import { Request, Response } from "express";
import {
  FITNESS_GOALS,
  MEDICAL_CONDITIONS,
  IHealthProfile,
} from "../models/User";
import { getUserRepository } from "../services/userRepository";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { computeTdeeGoals } from "../utils/tdee";

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await getUserRepository().findById(req.userId!);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const tdeeGoals = user.healthProfile
    ? computeTdeeGoals(user.healthProfile)
    : null;

  res.json({
    success: true,
    user,
    tdeeGoals,
  });
});

export const updateProfile = asyncHandler(
  async (req: Request, res: Response) => {
    const { name, healthProfile, profilePicture } = req.body as {
      name?: string;
      profilePicture?: string;
      healthProfile?: Partial<IHealthProfile>;
    };

    if (name !== undefined && !name.trim()) {
      throw new AppError("Name cannot be empty", 400);
    }

    if (healthProfile) {
      if (healthProfile.age !== undefined) {
        if (healthProfile.age < 13 || healthProfile.age > 120) {
          throw new AppError("Age must be between 13 and 120", 400);
        }
      }

      if (healthProfile.fitnessGoals !== undefined) {
        if (!FITNESS_GOALS.includes(healthProfile.fitnessGoals)) {
          throw new AppError("Invalid fitness goal", 400);
        }
      }

      if (healthProfile.medicalConditions !== undefined) {
        const invalid = healthProfile.medicalConditions.filter(
          (c) => !MEDICAL_CONDITIONS.includes(c)
        );
        if (invalid.length > 0) {
          throw new AppError("Invalid medical condition(s)", 400);
        }
      }
    }

    try {
      const user = await getUserRepository().updateProfile(req.userId!, {
        name: name?.trim(),
        profilePicture,
        healthProfile,
      });

      res.json({
        success: true,
        message: "Profile updated successfully",
        user,
      });
    } catch (err) {
      if ((err as { statusCode?: number }).statusCode === 404) {
        throw new AppError("User not found", 404);
      }
      throw err;
    }
  }
);
