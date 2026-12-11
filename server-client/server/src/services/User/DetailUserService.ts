import { prisma } from "../../prisma/index.js";

export class DetailUserService {
  async execute(userId: string) {
    // Query user profile fields without exposing sensitive data like password
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        avatar: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new Error("Utilizador não encontrado.");
    }

    return user;
  }
}