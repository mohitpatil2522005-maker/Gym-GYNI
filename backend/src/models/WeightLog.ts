import mongoose, { Document, Schema } from "mongoose";

export interface IWeightLog extends Document {
  userId: mongoose.Types.ObjectId;
  weight: number;
  date: Date;
  photoUrl?: string; // Base64 or external URL
  createdAt: Date;
  updatedAt: Date;
}

const weightLogSchema = new Schema<IWeightLog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    weight: {
      type: Number,
      required: [true, "Weight is required"],
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    photoUrl: {
      type: String, // Store base64 or path
    },
  },
  { timestamps: true }
);

// Compound index to quickly find logs by user and date
weightLogSchema.index({ userId: 1, date: -1 });

export const WeightLog = mongoose.model<IWeightLog>("WeightLog", weightLogSchema);
