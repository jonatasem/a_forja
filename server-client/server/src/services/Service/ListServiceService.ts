import { prisma } from "../../prisma/index.js";

// Fetch all active services ordered alphabetically by name
export class ListServiceService {
  async execute() {
    // Query only active services from the database
    const result = await prisma.service.findMany({
      where: {
        active: true,
      },
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        duration: true,
        active: true,
        createdAt: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return result;
  }
}