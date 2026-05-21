import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import {
  FITNESS_GOALS,
  MEDICAL_CONDITIONS,
  IHealthProfile,
} from "../models/User";
import { getUserRepository } from "../services/userRepository";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";

const signToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";

  if (!secret) {
    throw new AppError("Server configuration error", 500);
  }

  const signOptions: SignOptions = {
    expiresIn: expiresIn as SignOptions["expiresIn"],
  };

  return jwt.sign({ userId }, secret, signOptions);
};

const validateHealthProfile = (profile?: Partial<IHealthProfile>): void => {
  if (!profile) return;

  if (
    profile.fitnessGoals &&
    !FITNESS_GOALS.includes(profile.fitnessGoals)
  ) {
    throw new AppError("Invalid fitness goal", 400);
  }

  if (profile.medicalConditions) {
    const invalid = profile.medicalConditions.filter(
      (c) => !MEDICAL_CONDITIONS.includes(c)
    );
    if (invalid.length > 0) {
      throw new AppError("Invalid medical condition(s)", 400);
    }
  }

  if (profile.age !== undefined && (profile.age < 13 || profile.age > 120)) {
    throw new AppError("Age must be between 13 and 120", 400);
  }
};

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, healthProfile } = req.body;
  const repo = getUserRepository();

  if (!name?.trim() || !email?.trim() || !password) {
    throw new AppError("Name, email, and password are required", 400);
  }

  if (password.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  validateHealthProfile(healthProfile);

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await repo.findByEmail(normalizedEmail);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  try {
    const user = await repo.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      healthProfile: healthProfile ?? { medicalConditions: [] },
    });

    const token = signToken(user.id);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user,
    });
  } catch (err) {
    if ((err as { statusCode?: number }).statusCode === 409) {
      throw new AppError("Email already registered", 409);
    }
    throw err;
  }
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const repo = getUserRepository();

  if (!email?.trim() || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const user = await repo.findByEmailWithPassword(email.toLowerCase().trim());

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  const { password: _pw, ...publicUser } = user;
  const token = signToken(publicUser.id);

  res.json({
    success: true,
    message: "Login successful",
    token,
    user: publicUser,
  });
});
