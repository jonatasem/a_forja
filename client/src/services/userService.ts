import { api } from "./api";
import { CreateUserRequest, UserResponse } from "@/types/user";

export const userService = {
  // Cadastra um novo cliente/usuário no sistema
  async createUser(data: CreateUserRequest): Promise<UserResponse> {
    const response = await api.post<UserResponse>("/api/auth/register", data);
    return response.data;
  },

  // Busca todos os clientes (rota protegida para admin)
  async getAllClients(): Promise<UserResponse[]> {
    const { data } = await api.get<UserResponse[]>("/api/admin/users");
    return data;
  },
};