import type { AppointmentStatus, Prisma } from "@prisma/client";
import { prisma } from "../../prisma/index.js";
import { isManagement } from "../../config/roles.js";
import { dateTimeHelper } from "../../utils/dateTime.js";

export interface ListAppointmentServiceProps {
  userId: string;
  userRole?: string | undefined;
  status?: AppointmentStatus | undefined;
  date?: string | undefined;
  barberId?: string | undefined;
  clientId?: string | undefined;
}

export class ListAppointmentService {
  async execute({
    userId,
    userRole,
    status,
    date,
    barberId,
    clientId,
  }: ListAppointmentServiceProps) {
    const where: Prisma.AppointmentWhereInput = {};

    // Management roles (such as BARBER) can filter across barbers or clients; regular users see only their own appointments
    if (isManagement(userRole)) {
      if (barberId) where.barberId = barberId;
      if (clientId) where.clientId = clientId;
    } else {
      where.clientId = userId;
    }

    if (status) {
      where.status = status;
    }

    if (date) {
      const { year, monthIndex, day, dateUtc } = dateTimeHelper.parseWallClockDate(date);
      if (Number.isNaN(dateUtc.getTime())) {
        throw new Error("Formato de data inválido.");
      }

      const startOfDay = new Date(Date.UTC(year, monthIndex, day, 0, 0, 0, 0));
      const endOfDay = new Date(Date.UTC(year, monthIndex, day, 23, 59, 59, 999));

      where.date = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        services: true,
        client: { select: { id: true, name: true, email: true, phone: true } },
        barber: { select: { id: true, name: true, email: true, phone: true } },
      },
      orderBy: {
        date: "asc",
      },
    });

    return appointments;
  }
}