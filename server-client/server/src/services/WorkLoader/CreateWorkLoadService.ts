import { prisma } from "../../prisma/index.js";

export interface CreateWorkLoadProps {
  barberId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  breakStart?: string | null;
  breakEnd?: string | null;
}

export class CreateWorkLoadService {
  async execute({
    barberId,
    dayOfWeek,
    startTime,
    endTime,
    breakStart,
    breakEnd,
  }: CreateWorkLoadProps) {
    // Verify barber exists in database
    const barberExists = await prisma.user.findUnique({
      where: { id: barberId },
    });

    if (!barberExists) {
      throw new Error("Barbeiro não encontrado.");
    }

    // Check if a work schedule already exists for this barber on the given day of week
    const workLoadExists = await prisma.workLoad.findUnique({
      where: {
        barberId_dayOfWeek: {
          barberId,
          dayOfWeek,
        },
      },
    });

    if (workLoadExists) {
      throw new Error("Já existe um horário cadastrado para este dia da semana. Use a opção de atualizar.");
    }

    // Create work schedule record converting undefined break bounds to null
    const workLoadService = await prisma.workLoad.create({
      data: {
        barberId,
        dayOfWeek,
        startTime,
        endTime,
        breakStart: breakStart ?? null,
        breakEnd: breakEnd ?? null,
      },
    });

    return workLoadService;
  }
}