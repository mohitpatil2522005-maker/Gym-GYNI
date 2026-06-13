import { IHealthProfile, FitnessGoal } from "../models/User";
import { AppError } from "../utils/AppError";

export interface FoodScanResult {
  foodName: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  servingSize: string;
  healthScore: number;
  recommendation: string;
  warnings: string[];
  mode: "ai" | "demo";
}

interface OpenAIFoodJson {
  foodName: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  servingSize: string;
  healthScore: number;
  recommendation: string;
  warnings: string[];
}

const buildHealthContext = (profile: IHealthProfile): string => {
  const conditions =
    profile.medicalConditions?.length > 0
      ? profile.medicalConditions.join(", ")
      : "none";

  return `User profile:
- Fitness goal: ${profile.fitnessGoals ?? "not specified"}
- Age: ${profile.age ?? "not specified"}
- Gender: ${profile.gender ?? "not specified"}
- Medical conditions: ${conditions}`;
};

const demoAnalysis = (profile: IHealthProfile): FoodScanResult => {
  const goal = profile.fitnessGoals ?? "Maintenance";
  const hasDiabetes = profile.medicalConditions?.includes("Diabetes");
  const hasBp = profile.medicalConditions?.includes("High Blood Pressure");
  const hasChol = profile.medicalConditions?.includes("High Cholesterol");

  const meals: Record<
    FitnessGoal,
    Omit<FoodScanResult, "mode" | "warnings"> & { warnings: string[] }
  > = {
    "Weight Loss": {
      foodName: "Grilled chicken salad bowl",
      description:
        "Estimated balanced meal — lean protein with vegetables, moderate carbs.",
      calories: 420,
      protein: 38,
      carbs: 32,
      fat: 14,
      fiber: 8,
      servingSize: "1 medium bowl (~350g)",
      healthScore: 8,
      recommendation:
        "Good fit for weight loss: high protein supports fullness and muscle retention while training.",
      warnings: [],
    },
    "Muscle Gain": {
      foodName: "Chicken rice bowl with vegetables",
      description:
        "Estimated post-workout style meal — solid protein and carbs for recovery.",
      calories: 620,
      protein: 45,
      carbs: 72,
      fat: 16,
      fiber: 6,
      servingSize: "1 large bowl (~450g)",
      healthScore: 8,
      recommendation:
        "Solid choice for muscle gain: prioritize hitting daily protein; add fruit if calories are still low.",
      warnings: [],
    },
    Maintenance: {
      foodName: "Balanced mixed plate",
      description:
        "Estimated everyday meal — moderate macros across food groups.",
      calories: 520,
      protein: 32,
      carbs: 48,
      fat: 20,
      fiber: 7,
      servingSize: "1 standard plate",
      healthScore: 7,
      recommendation:
        "Reasonable maintenance meal. Track portions if eating out often.",
      warnings: [],
    },
  };

  const base = meals[goal as FitnessGoal] ?? meals.Maintenance;
  const warnings = [...base.warnings];

  if (hasDiabetes) {
    warnings.push("Monitor total carbs; pair with protein and fiber to reduce glucose spikes.");
  }
  if (hasBp) {
    warnings.push("Limit added salt and processed sauces when possible.");
  }
  if (hasChol) {
    warnings.push("Favor lean proteins and limit fried foods / heavy cream sauces.");
  }

  return { ...base, warnings, mode: "demo" };
};

const analyzeWithOpenAI = async (
  imageBase64: string,
  mimeType: string,
  profile: IHealthProfile
): Promise<FoodScanResult> => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new AppError("OpenAI API key not configured", 503);
  }

  const prompt = `You are a nutrition coach for gym beginners. Analyze this food photo and respond with JSON only.

${buildHealthContext(profile)}

Return JSON with these exact keys:
foodName, description, calories, protein, carbs, fat, fiber, servingSize, healthScore (1-10 integer), recommendation (personalized to their goal and conditions), warnings (string array, can be empty).

Estimate macros for a typical serving visible in the image. Be practical and conservative.`;

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const requestBody: any = {
    model,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: prompt },
          {
            type: "image_url",
            image_url: {
              url: `data:${mimeType};base64,${imageBase64}`,
            },
          },
        ],
      },
    ],
  };

  // Newer models (o1, o3, gpt-5, etc.) require max_completion_tokens instead of max_tokens
  if (model.startsWith("o") || model.includes("gpt-5")) {
    requestBody.max_completion_tokens = 800;
  } else {
    requestBody.max_tokens = 800;
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("OpenAI error:", errText);
    throw new AppError("AI analysis failed. Try again or use demo mode.", 502);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new AppError("Empty AI response", 502);
  }

  const parsed = JSON.parse(content) as OpenAIFoodJson;

  return {
    foodName: parsed.foodName,
    description: parsed.description,
    calories: Math.round(parsed.calories),
    protein: Math.round(parsed.protein),
    carbs: Math.round(parsed.carbs),
    fat: Math.round(parsed.fat),
    fiber: Math.round(parsed.fiber ?? 0),
    servingSize: parsed.servingSize,
    healthScore: Math.min(10, Math.max(1, Math.round(parsed.healthScore))),
    recommendation: parsed.recommendation,
    warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
    mode: "ai",
  };
};

export const analyzeFoodImage = async (
  imageBase64: string,
  mimeType: string,
  profile: IHealthProfile
): Promise<FoodScanResult> => {
  if (process.env.OPENAI_API_KEY) {
    try {
      return await analyzeWithOpenAI(imageBase64, mimeType, profile);
    } catch (err) {
      // Gracefully handle OpenAI errors (like insufficient_quota) and fall back
      console.error("OpenAI scan failed (Quota/API Error), falling back to demo mode.");
    }
  }

  return demoAnalysis(profile);
};

