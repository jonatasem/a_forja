import { prisma } from "../../prisma/index.js";

export class ListWorkLoadByBarberService {
  async execute(barberId: string) {
    const workLoads = await prisma.workLoad.findMany({
      where: {
        barberId: barberId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return workLoads;
  }
}