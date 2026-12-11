import { prisma } from "../../prisma/index.js";

export interface CreateTimeOffProps {
  barberId: string;
  startTime: string | Date;
  endTime: string | Date;
  userId: string;
  userRole: string;
}

export class CreateTimeOffService {
  async execute({
    barberId,
    startTime,
    endTime,
    userId,
    userRole,
  }: CreateTimeOffProps) {
    // Allow only a BARBER user to manage their own time-off block
    const isBarber = userRole?.toUpperCase() === "BARBER";
    if (!isBarber || userId !== barberId) {
      throw new Error("Você não tem permissão para cadastrar folga para este barbeiro.");
    }

    // Parse start and end timestamps with native Date
    const start = new Date(startTime);
    const end = new Date(endTime);

    // Validate that both dates are valid
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new Error("Data de início ou término inválida.");
    }

    // Ensure end time is after start time
    if (start >= end) {
      throw new Error("O horário final deve ser maior que o horário inicial.");
    }

    // Confirm target user exists and has the BARBER role
    const barber = await prisma.user.findUnique({ where: { id: barberId } });
    if (!barber || barber.role !== "BARBER") {
      throw new Error("Barbeiro não encontrado.");
    }

    // Check for overlapping time-off blocks for this barber
    const overlappingTimeOff = await prisma.timeOff.findFirst({
      where: {
        barberId,
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });

    if (overlappingTimeOff) {
      throw new Error("Já existe uma folga/bloqueio cadastrado para este período.");
    }

    // Persist the new time-off entry in the database
    return await prisma.timeOff.create({
      data: {
        barberId,
        startTime: start,
        endTime: end,
      },
    });
  }
}