import { prisma } from "../../prisma/index.js";
import { dateTimeHelper } from "../../utils/dateTime.js";

export interface ListWorkLoadProps {
  barberId: string;
  serviceIds: string[];
  date: string; // Expected format: "YYYY-MM-DD"
  slotStep?: number; // Step interval in minutes between generated slots (default: 30)
}

// Represents a blocked time range in minutes from 00:00 of the queried day
interface OccupiedInterval {
  start: number;
  end: number;
}

export class ListWorkLoadService {
  // Calculate available start times ("HH:mm") considering total duration of selected services
  async execute({ barberId, serviceIds, date, slotStep = 30 }: ListWorkLoadProps) {
    // 1. Validate barber existence and BARBER role
    const barber = await prisma.user.findUnique({ where: { id: barberId } });
    if (!barber || barber.role !== "BARBER") {
      throw new Error("Barbeiro não encontrado.");
    }

    // 2. Fetch and validate selected active services
    const services = await prisma.service.findMany({
      where: {
        id: { in: serviceIds },
        active: true,
      },
    });

    if (services.length !== serviceIds.length) {
      throw new Error("Um ou mais serviços selecionados estão inativos ou não existem.");
    }

    // Sum total duration across all selected services
    const totalDuration = services.reduce((acc, service) => acc + service.duration, 0);

    // Resolve day of week and UTC day boundaries matching CreateAppointmentService persistence
    const dayOfWeek = dateTimeHelper.getDayOfWeekFromDateString(date);
    const { startOfDay, endOfDay } = dateTimeHelper.getUtcDayRange(date);

    // 3. Load barber's work schedule for this day of week
    const workingHour = await prisma.workLoad.findFirst({
      where: { barberId, dayOfWeek, active: true },
    });

    // Return empty array if the barber does not work on this day
    if (!workingHour) return [];

    const workStartMinutes = dateTimeHelper.timeToMinutes(workingHour.startTime);
    const workEndMinutes = dateTimeHelper.timeToMinutes(workingHour.endTime);
    const breakStartMinutes = workingHour.breakStart
      ? dateTimeHelper.timeToMinutes(workingHour.breakStart)
      : null;
    const breakEndMinutes = workingHour.breakEnd
      ? dateTimeHelper.timeToMinutes(workingHour.breakEnd)
      : null;

    // 4. Fetch non-canceled appointments for the target date
    const existingAppointments = await prisma.appointment.findMany({
      where: {
        barberId,
        date: { gte: startOfDay, lte: endOfDay },
        status: { not: "CANCELED" },
      },
      select: {
        date: true,
        services: { select: { duration: true } },
      },
    });

    // 5. Fetch schedule time-off blocks overlapping the target date
    const scheduleBlocks = await prisma.timeOff.findMany({
      where: {
        barberId,
        startTime: { lte: endOfDay },
        endTime: { gte: startOfDay },
      },
    });

    const occupiedIntervals: OccupiedInterval[] = [];

    // Convert existing appointments into minute intervals matching stored UTC wall-clock time
    existingAppointments.forEach((app) => {
      const start = dateTimeHelper.toMinutesFromUtcDate(new Date(app.date));
      const appTotalDuration = app.services.reduce((acc, s) => acc + s.duration, 0);
      const end = start + appTotalDuration;
      occupiedIntervals.push({ start, end });
    });

    // Convert time-off blocks into minutes relative to 00:00 of the queried day
    const startOfDayMs = startOfDay.getTime();
    scheduleBlocks.forEach((block) => {
      const blockStartMs = new Date(block.startTime).getTime();
      const blockEndMs = new Date(block.endTime).getTime();

      const start = Math.max(0, Math.floor((blockStartMs - startOfDayMs) / 60000));
      const end = Math.min(1440, Math.ceil((blockEndMs - startOfDayMs) / 60000));

      occupiedIntervals.push({ start, end });
    });

    // Compare against current São Paulo time in wall-clock representation to filter past slots
    const spNowWallClock = dateTimeHelper.getNowInSaoPauloWallClock();
    const isToday = date === dateTimeHelper.toDateString(spNowWallClock);
    const currentMinutes = dateTimeHelper.toMinutesFromUtcDate(spNowWallClock);
    const availableHours: string[] = [];

    // Scan shift in step intervals and verify the full service duration fits without conflicts
    for (
      let current = workStartMinutes;
      current + totalDuration <= workEndMinutes;
      current += slotStep
    ) {
      const slotStart = current;
      const slotEnd = current + totalDuration;

      // Skip past slots when querying today
      if (isToday && slotStart <= currentMinutes) {
        continue;
      }

      // Skip slots overlapping the break window
      if (breakStartMinutes !== null && breakEndMinutes !== null) {
        if (slotStart < breakEndMinutes && slotEnd > breakStartMinutes) {
          continue;
        }
      }

      // Skip slots overlapping existing appointments or time-off blocks
      const hasConflict = occupiedIntervals.some(
        (interval) => slotStart < interval.end && slotEnd > interval.start
      );

      if (!hasConflict) {
        availableHours.push(dateTimeHelper.minutesToTime(slotStart));
      }
    }

    return availableHours;
  }
}