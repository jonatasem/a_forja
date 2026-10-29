import { api } from "./api";
import { 
  ForgotPasswordRequest, 
  ForgotPasswordResponse, 
  ResetPasswordRequest, 
  ResetPasswordResponse 
} from "@/types/auth"; 

export const resetPasswordService = {
  // Solicita o envio das instruções/token para recuperação de senha
  async forgotPassword(data: ForgotPasswordRequest): Promise<ForgotPasswordResponse> {
    const response = await api.post<ForgotPasswordResponse>("/api/auth/forgot-password", data);
    return response.data;
  },

  // Redefine a senha utilizando o token recebido
  async resetPassword(data: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    const response = await api.post<ResetPasswordResponse>("/api/auth/reset-password", data);
    return response.data;
  },
};