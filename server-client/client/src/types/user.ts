export type UserRole = "CLIENT" | "BARBER";

export interface CreateUserRequest {
  name: string;
  phone: string;
  email: string;
  password: string;
}

export interface UserResponse {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole | string;
  avatar?: string | null;
  createdAt: string;
  updatedAt?: string;
}