import { api } from "./api";
import type {
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
} from "@/types/auth";

export const resetPasswordService = {
  // Request password reset instructions or token by email
  async forgotPassword(data: ForgotPasswordRequest): Promise<ForgotPasswordResponse> {
    const response = await api.post<ForgotPasswordResponse>("/api/auth/forgot-password", data);
    return response.data;
  },

  // Reset account password using the received reset token
  async resetPassword(data: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    const response = await api.post<ResetPasswordResponse>("/api/auth/reset-password", data);
    return response.data;
  },
};