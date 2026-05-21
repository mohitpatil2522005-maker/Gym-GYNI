import { Request, Response } from "express";
import { getUserRepository } from "../services/userRepository";
import { analyzeFoodImage } from "../services/foodScan.service";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];

const parseDataUrl = (
  dataUrl: string
): { mimeType: string; base64: string } => {
  const match = dataUrl.match(/^data:(image\/\w+);base64,(.+)$/);
  if (!match) {
    throw new AppError(
      "Invalid image format. Use a JPEG, PNG, or WebP photo.",
      400
    );
  }

  const mimeType = match[1];
  const base64 = match[2];

  if (!ALLOWED_MIME.includes(mimeType)) {
    throw new AppError("Only JPEG, PNG, and WebP images are supported", 400);
  }

  const sizeBytes = Math.ceil((base64.length * 3) / 4);
  if (sizeBytes > MAX_IMAGE_BYTES) {
    throw new AppError("Image must be under 5MB", 400);
  }

  return { mimeType, base64 };
};

export const scanFood = asyncHandler(async (req: Request, res: Response) => {
  const { image } = req.body as { image?: string };

  if (!image || typeof image !== "string") {
    throw new AppError("Food image is required", 400);
  }

  const { mimeType, base64 } = parseDataUrl(image);

  const user = await getUserRepository().findById(req.userId!);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  const result = await analyzeFoodImage(base64, mimeType, user.healthProfile);

  res.json({
    success: true,
    message:
      result.mode === "ai"
        ? "Food analyzed with AI"
        : "Demo analysis (add OPENAI_API_KEY for real vision AI)",
    scan: result,
  });
});
