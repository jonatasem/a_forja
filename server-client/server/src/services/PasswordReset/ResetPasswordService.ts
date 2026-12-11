import bcrypt from "bcryptjs";
import { prisma } from "../../prisma/index.js";

export interface ResetPasswordDTO {
  token: string;
  newPassword: string;
}

export class ResetPasswordService {
  async execute({ token, newPassword }: ResetPasswordDTO) {
    // Find reset record by token
    const passwordReset = await prisma.passwordReset.findUnique({
      where: { token },
    });

    if (!passwordReset) {
      throw new Error("Token de recuperação inválido ou inexistente.");
    }

    // Delete expired token and reject request if past expiration time
    if (new Date() > passwordReset.expiresAt) {
      await prisma.passwordReset.delete({ where: { id: passwordReset.id } });
      throw new Error("Token de recuperação expirado.");
    }

    // Hash the new password using bcrypt with 10 salt rounds
    const passwordHash = await bcrypt.hash(newPassword, 10);

    // Update user password and consume the one-time reset token
    await prisma.user.update({
      where: { id: passwordReset.userId },
      data: { password: passwordHash },
    });

    await prisma.passwordReset.delete({
      where: { id: passwordReset.id },
    });

    return { message: "Senha redefinida com sucesso." };
  }
}