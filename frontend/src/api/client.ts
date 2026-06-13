import type {
  ApiError,
  AuthResponse,
  FoodScanResponse,
  HealthProfile,
  User,
} from "../types";

const API_BASE = import.meta.env.VITE_API_URL || "";

class ApiClientError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "ApiClientError";
    this.statusCode = statusCode;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiClientError(
      "Cannot reach the API. In a terminal run: cd backend → npm run dev (and keep frontend running with npm run dev).",
      0
    );
  }

  let data: unknown;
  const text = await response.text();
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new ApiClientError(
      response.ok
        ? "Invalid response from server"
        : `Request failed (${response.status})`,
      response.status
    );
  }

  if (!response.ok) {
    const error = data as ApiError;
    throw new ApiClientError(
      error.message || "Something went wrong",
      response.status
    );
  }

  return data as T;
}

export const api = {
  signup: (payload: {
    name: string;
    email: string;
    password: string;
    healthProfile: HealthProfile;
  }) =>
    request<AuthResponse>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (email: string, password: string) =>
    request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  getProfile: (token: string) =>
    request<{ success: boolean; user: User; tdeeGoals: import("../types").TdeeGoals | null }>("/api/user/profile", {}, token),

  updateProfile: (
    token: string,
    payload: { name?: string; profilePicture?: string; healthProfile?: Partial<HealthProfile> }
  ) =>
    request<{ success: boolean; message: string; user: User }>(
      "/api/user/profile",
      { method: "PUT", body: JSON.stringify(payload) },
      token
    ),

  scanFood: (token: string, imageDataUrl: string) =>
    request<FoodScanResponse>("/api/scan/food", {
      method: "POST",
      body: JSON.stringify({ image: imageDataUrl }),
    }, token),

  get: <T>(path: string, token?: string | null) =>
    request<T>(path, {}, token),

  post: <T>(path: string, payload: unknown, token?: string | null) =>
    request<T>(path, {
      method: "POST",
      body: JSON.stringify(payload),
    }, token),
};

export { ApiClientError };
