import { api } from "./api";

export interface LoginCredentialsProps {
  phone: string;
  password: string;
}

export interface LoginResponseProps {
  user: {
    id: string;
    name: string;
    phone: string;
    email: string;
    role: string;
  };
  token: string;
}

export const authService = {
  async checkPhone(phone: string): Promise<{ name: string }> {
    const response = await api.post("/api/auth/check-phone", { numberPhone: phone });
    return response.data;
  },

  async login(credentials: LoginCredentialsProps): Promise<LoginResponseProps> {
    const response = await api.post("/api/auth/login", credentials);
    return response.data;
  },
};