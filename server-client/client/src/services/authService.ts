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
  // Verify phone availability/existence before login or registration
  async checkPhone(phone: string): Promise<{ name: string }> {
    const response = await api.post<{ name: string }>("/api/auth/check-phone", {
      numberPhone: phone,
    });
    return response.data;
  },

  // Authenticate user with phone and password and return token + user data
  async login(credentials: LoginCredentialsProps): Promise<LoginResponseProps> {
    const response = await api.post<LoginResponseProps>("/api/auth/login", credentials);
    return response.data;
  },
};