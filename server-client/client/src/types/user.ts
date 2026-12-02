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
  role: string;
  avatar?: string;
  createdAt: string;
}