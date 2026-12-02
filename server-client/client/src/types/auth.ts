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