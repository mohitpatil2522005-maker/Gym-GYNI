import mongoose from "mongoose";

export const isMemoryMode = (): boolean =>
  process.env.MONGODB_URI === "memory";

export const connectDB = async (): Promise<void> => {
  if (isMemoryMode()) {
    console.log(
      "Using in-memory user store (dev only — data resets when the server stops)"
    );
    return;
  }

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment variables");
  }

  await mongoose.connect(uri);
  console.log("MongoDB connected");
};
