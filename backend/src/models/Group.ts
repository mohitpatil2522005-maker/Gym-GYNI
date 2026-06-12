import mongoose, { Document, Schema } from "mongoose";

export interface IGroup extends Document {
  name: string;
  description: string;
  category: string;
  members: mongoose.Types.ObjectId[];
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const groupSchema = new Schema<IGroup>(
  {
    name: { type: String, required: true },
    description: { type: String },
    category: { type: String, default: "General" },
    members: [{ type: Schema.Types.ObjectId, ref: "User" }],
    isPrivate: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Group = mongoose.model<IGroup>("Group", groupSchema);
