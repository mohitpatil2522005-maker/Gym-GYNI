import { randomUUID } from "crypto";
import { IHealthProfile } from "../models/User";
import {
  CreateUserInput,
  PublicUser,
  UserRepository,
} from "./userRepository";

interface MemoryUser extends PublicUser {
  password: string;
}

const users = new Map<string, MemoryUser>();
const emailIndex = new Map<string, string>();

const toPublic = (user: MemoryUser): PublicUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  profilePicture: user.profilePicture,
  healthProfile: user.healthProfile,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const memoryUserRepository: UserRepository = {
  async findByEmail(email) {
    const id = emailIndex.get(email);
    if (!id) return null;
    const user = users.get(id);
    return user ? toPublic(user) : null;
  },

  async findByEmailWithPassword(email) {
    const id = emailIndex.get(email);
    if (!id) return null;
    const user = users.get(id);
    return user ?? null;
  },

  async findById(id) {
    const user = users.get(id);
    return user ? toPublic(user) : null;
  },

  async create(input) {
    const email = input.email.toLowerCase().trim();
    if (emailIndex.has(email)) {
      const err = new Error("Email already registered") as Error & {
        statusCode: number;
      };
      err.statusCode = 409;
      throw err;
    }

    const now = new Date();
    const user: MemoryUser = {
      id: randomUUID(),
      name: input.name.trim(),
      email,
      password: input.password,
      healthProfile: input.healthProfile,
      createdAt: now,
      updatedAt: now,
    };

    users.set(user.id, user);
    emailIndex.set(email, user.id);
    return toPublic(user);
  },

  async updateProfile(id, updates) {
    const user = users.get(id);
    if (!user) {
      const err = new Error("User not found") as Error & { statusCode: number };
      err.statusCode = 404;
      throw err;
    }

    if (updates.name !== undefined) {
      user.name = updates.name.trim();
    }

    if (updates.profilePicture !== undefined) {
      user.profilePicture = updates.profilePicture;
    }

    if (updates.healthProfile) {
      const hp = updates.healthProfile;
      if (hp.age !== undefined) user.healthProfile.age = hp.age;
      if (hp.gender !== undefined) user.healthProfile.gender = hp.gender;
      if (hp.fitnessGoals !== undefined) {
        user.healthProfile.fitnessGoals = hp.fitnessGoals;
      }
      if (hp.medicalConditions !== undefined) {
        user.healthProfile.medicalConditions = hp.medicalConditions;
      }
    }

    user.updatedAt = new Date();
    return toPublic(user);
  },
};
