import { prisma } from "../../prisma/index.js";

// Return all active barbers
export class ListBarberService {
  async execute() {
    const barbers = await prisma.user.findMany({
      where: {
        role: "BARBER",
        status: "ACTIVE",
      },
      select: {
        id: true,
        role: true,
        status: true,
        name: true,
      },
    });

    return barbers;
  }
}