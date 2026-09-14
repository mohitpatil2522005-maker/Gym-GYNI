import { IHealthProfile } from "../models/User";
import { isMemoryMode } from "../config/db";
import { memoryUserRepository } from "./memoryUserRepository";
import { mongooseUserRepository } from "./mongooseUserRepository";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  profilePicture?: string;
  healthProfile: IHealthProfile;
  createdAt: Date;
  updatedAt?: Date;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  healthProfile: IHealthProfile;
}

export interface UserRepository {
  findByEmail(email: string): Promise<PublicUser | null>;
  findByEmailWithPassword(
    email: string
  ): Promise<(PublicUser & { password: string }) | null>;
  findById(id: string): Promise<PublicUser | null>;
  create(input: CreateUserInput): Promise<PublicUser>;
  updateProfile(
    id: string,
    updates: {
      name?: string;
      profilePicture?: string;
      healthProfile?: Partial<IHealthProfile>;
    }
  ): Promise<PublicUser>;
}

let repository: UserRepository | null = null;

export const getUserRepository = (): UserRepository => {
  if (!repository) {
    repository = isMemoryMode()
      ? memoryUserRepository
      : mongooseUserRepository;
  }
  return repository;
};
