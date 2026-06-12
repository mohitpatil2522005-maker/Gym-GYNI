import mongoose, { Document, Schema } from "mongoose";

export const FITNESS_GOALS = [
  "Weight Loss",
  "Muscle Gain",
  "Maintenance",
] as const;

export const MEDICAL_CONDITIONS = [
  "Diabetes",
  "High Blood Pressure",
  "High Cholesterol",
] as const;

export type FitnessGoal = (typeof FITNESS_GOALS)[number];
export type MedicalCondition = (typeof MEDICAL_CONDITIONS)[number];

export interface IHealthProfile {
  age?: number;
  gender?: string;
  fitnessGoals?: FitnessGoal;
  medicalConditions: MedicalCondition[];
  startWeight?: number;
  goalWeight?: number;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  healthProfile: IHealthProfile;
  streakCount: number;
  lastLogDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const healthProfileSchema = new Schema<IHealthProfile>(
  {
    age: { type: Number, min: 13, max: 120 },
    gender: { type: String, trim: true },
    fitnessGoals: {
      type: String,
      enum: FITNESS_GOALS,
    },
    medicalConditions: {
      type: [String],
      enum: MEDICAL_CONDITIONS,
      default: [],
    },
    startWeight: { type: Number },
    goalWeight: { type: Number },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },
    healthProfile: {
      type: healthProfileSchema,
      default: () => ({ medicalConditions: [] }),
    },
    streakCount: {
      type: Number,
      default: 0,
    },
    lastLogDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", userSchema);
