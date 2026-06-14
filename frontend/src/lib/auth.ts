import { supabase, type User, type Session } from "./supabase";
import type { HealthProfile } from "../types";

export interface AuthUser extends User {
  user_metadata: {
    name?: string;
    health_profile?: HealthProfile;
  };
}

export interface AuthResponse {
  success: boolean;
  message: string;
  session: Session | null;
  user: AuthUser | null;
}

export async function signUp(
  email: string,
  password: string,
  userData: {
    name: string;
    healthProfile: HealthProfile;
  }
): Promise<AuthResponse> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: userData,
    },
  });

  if (error) {
    return {
      success: false,
      message: error.message,
      session: null,
      user: null,
    };
  }

  return {
    success: true,
    message: "Account created successfully",
    session: data.session,
    user: data.user as AuthUser,
  };
}

export async function signIn(
  email: string,
  password: string
): Promise<AuthResponse> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      success: false,
      message: error.message,
      session: null,
      user: null,
    };
  }

  return {
    success: true,
    message: "Login successful",
    session: data.session,
    user: data.user as AuthUser,
  };
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export async function getSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const { data } = await supabase.auth.getUser();
  return data.user as AuthUser | null;
}

export function setupAuthListener(
  callback: (session: Session | null) => void
): { unsubscribe: () => void } {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return {
    unsubscribe: () => data.subscription.unsubscribe(),
  };
}