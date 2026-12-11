import { prisma } from "../../prisma/index.js";

interface CreateServiceProps {
  name: string;
  description: string;
  price: number;
  duration: number;
}

export class CreateServiceService {
  async execute({ name, description, price, duration }: CreateServiceProps) {
    const cleanName = name.trim();

    // Case-insensitive lookup compatible with MongoDB to prevent duplicate service names
    const serviceExists = await prisma.service.findFirst({
      where: {
        name: {
          equals: cleanName,
          mode: "insensitive",
        },
      },
    });

    if (serviceExists) {
      throw new Error("Já existe um serviço cadastrado com este nome.");
    }

    // Persist new service record in the database
    const service = await prisma.service.create({
      data: {
        name: cleanName,
        description: description.trim(),
        price,
        duration,
      },
    });

    return service;
  }
}