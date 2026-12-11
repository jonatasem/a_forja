import { prisma } from "../../prisma/index.js";

export class GetUsersService {
  async execute() {
    // Fetch all client users ordered from newest to oldest
    const users = await prisma.user.findMany({
      where: {
        role: "CLIENT",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatar: true,
        status: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return users;
  }
}