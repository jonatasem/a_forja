import { api } from "./api";
import type { CreateUserRequest, UserResponse } from "@/types/user";

export const userService = {
  // Register a new user account in the application
  async createUser(data: CreateUserRequest): Promise<UserResponse> {
    const response = await api.post<UserResponse>("/api/auth/register", data);
    return response.data;
  },

  // Fetch registered users/clients (verify route path against Fastify registration)
  async getAllClients(): Promise<UserResponse[]> {
    const { data } = await api.get<UserResponse[]>("/api/admin/users");
    return data;
  },
};