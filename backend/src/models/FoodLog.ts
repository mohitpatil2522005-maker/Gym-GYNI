import mongoose, { Document, Schema } from "mongoose";

export interface IFoodLog extends Document {
  userId: mongoose.Types.ObjectId;
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  quantity: number;
  unit: string;
  healthScore: number;
  source: "barcode" | "ai" | "manual";
  imageUrl?: string;
  date: Date;
  ingredients?: Array<{
    name: string;
    quantity: number;
    unit: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    sugar: number;
  }>;
}

const foodLogSchema = new Schema<IFoodLog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    foodName: { type: String, required: true },
    calories: { type: Number, required: true },
    protein: { type: Number, required: true },
    carbs: { type: Number, required: true },
    fat: { type: Number, required: true },
  fiber: { type: Number, default: 0 },
  sugar: { type: Number, default: 0 },
  quantity: { type: Number, required: true, default: 1 },
  unit: { type: String, required: true, default: "serving" },
  healthScore: { type: Number, required: true, min: 1, max: 10 },
    source: {
      type: String,
      enum: ["barcode", "ai", "manual"],
      default: "ai",
    },
    imageUrl: { type: String },
    date: { type: Date, default: Date.now, index: true },
    ingredients: [
      {
        name: { type: String, required: true },
        quantity: { type: Number, required: true },
        unit: { type: String, required: true },
        calories: { type: Number, required: true },
        protein: { type: Number, required: true },
        carbs: { type: Number, required: true },
        fat: { type: Number, required: true },
        fiber: { type: Number, default: 0 },
        sugar: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

export const FoodLog = mongoose.model<IFoodLog>("FoodLog", foodLogSchema);
