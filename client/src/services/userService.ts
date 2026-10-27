import { api } from './api';

export interface CreateUserRequest {
  name: string;
  phone: string;
  email: string;
  password: string;
}

export interface CreateUserResponse {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: string;
  avatar?: string;
  createdAt: string;
}

export const userService = {
  // Cadatra um novo cliente
  async createUser(data: CreateUserRequest): Promise<CreateUserResponse> {
    const response = await api.post<CreateUserResponse>('/api/auth/register', data);
    return response.data;
  },

  // Busca todos os clientes (somente admin acessa essa rota, protegida no backend);
  async getAllClients(): Promise<CreateUserResponse[]> {
    const { data } = await api.get("/api/admin/users");
    return data;
  },
};