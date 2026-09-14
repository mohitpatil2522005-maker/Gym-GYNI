import { User, IHealthProfile } from "../models/User";
import {
  CreateUserInput,
  PublicUser,
  UserRepository,
} from "./userRepository";

const toPublic = (user: InstanceType<typeof User>): PublicUser => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  profilePicture: user.profilePicture,
  healthProfile: user.healthProfile,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const mongooseUserRepository: UserRepository = {
  async findByEmail(email) {
    const user = await User.findOne({ email });
    return user ? toPublic(user) : null;
  },

  async findByEmailWithPassword(email) {
    const user = await User.findOne({ email }).select("+password");
    if (!user) return null;
    return {
      ...toPublic(user),
      password: user.password,
    };
  },

  async findById(id) {
    const user = await User.findById(id);
    return user ? toPublic(user) : null;
  },

  async create(input) {
    const user = await User.create({
      name: input.name,
      email: input.email,
      password: input.password,
      healthProfile: input.healthProfile,
    });
    return toPublic(user);
  },

  async updateProfile(id, updates) {
    const user = await User.findById(id);
    if (!user) {
      const err = new Error("User not found") as Error & { statusCode: number };
      err.statusCode = 404;
      throw err;
    }

    if (updates.name !== undefined) {
      user.name = updates.name;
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

    await user.save();
    return toPublic(user);
  },
};
