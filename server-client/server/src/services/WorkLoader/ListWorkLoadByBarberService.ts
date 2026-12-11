import { prisma } from "../../prisma/index.js";

export class ListWorkLoadByBarberService {
  async execute(barberId: string) {
    // Fetch work schedules for the authenticated barber ordered from newest to oldest
    const workLoads = await prisma.workLoad.findMany({
      where: {
        barberId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return workLoads;
  }
}