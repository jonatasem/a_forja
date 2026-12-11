export type UserRole = "CLIENT" | "BARBER";

export interface LoginCredentials {
  phone: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole | string;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  token?: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
}