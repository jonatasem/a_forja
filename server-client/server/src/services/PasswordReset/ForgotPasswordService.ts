import crypto from "node:crypto";
import { prisma } from "../../prisma/index.js";

export interface ForgotPasswordDTO {
  email: string;
}

export class ForgotPasswordService {
  async execute({ email }: ForgotPasswordDTO) {
    // Look up user by email
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new Error("Usuário não encontrado com este e-mail.");
    }

    // Remove previous reset tokens for this user before creating a fresh one
    await prisma.passwordReset.deleteMany({
      where: { userId: user.id },
    });

    // Generate a cryptographically secure random token (64 hex chars)
    const token = crypto.randomBytes(32).toString("hex");
    // Set expiration timestamp to 1 hour from now
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60);

    // Persist password reset token linked to the user
    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        token,
        expiresAt,
      },
    });

    // Return token directly so the frontend can proceed to reset password
    return {
      message: "Token de recuperação gerado com sucesso.",
      token,
    };
  }
}