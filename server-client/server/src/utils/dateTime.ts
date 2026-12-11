const SAO_PAULO_OFFSET_MS = -3 * 60 * 60 * 1000; // UTC-3 (America/Sao_Paulo)

export interface ParsedDateTimeParts {
  year: number;
  monthIndex: number; // 0-11
  day: number;
  hours: number;
  minutes: number;
  dateUtc: Date;
}

export const dateTimeHelper = {
  // Parse string or Date preserving wall-clock year/month/day/hour/minute in UTC
  parseWallClockDate(input: string | Date): ParsedDateTimeParts {
    let year: number;
    let monthIndex: number;
    let day: number;
    let hours: number;
    let minutes: number;

    if (typeof input === "string") {
      const cleanDate = input.trim().replace(/Z$/i, "");
      const [datePart, timePart = "00:00"] = cleanDate.split(/[T ]/);
      const [y, m, d] = (datePart ?? "").split("-").map(Number);
      const [h, min] = (timePart ?? "").split(":").map(Number);

      year = y ?? 0;
      monthIndex = (m ?? 1) - 1;
      day = d ?? 1;
      hours = Number.isNaN(h) ? 0 : (h ?? 0);
      minutes = Number.isNaN(min) ? 0 : (min ?? 0);
    } else {
      year = input.getUTCFullYear();
      monthIndex = input.getUTCMonth();
      day = input.getUTCDate();
      hours = input.getUTCHours();
      minutes = input.getUTCMinutes();
    }

    const dateUtc = new Date(Date.UTC(year, monthIndex, day, hours, minutes, 0, 0));

    return { year, monthIndex, day, hours, minutes, dateUtc };
  },

  // Get current date/time shifted to America/Sao_Paulo (UTC-3) represented in UTC fields
  getNowInSaoPauloWallClock(now: Date = new Date()): Date {
    return new Date(now.getTime() + SAO_PAULO_OFFSET_MS);
  },

  // Format a wall-clock Date into "YYYY-MM-DD" using UTC getters
  toDateString(date: Date): string {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  },

  // Get day of week (0 = Sunday .. 6 = Saturday) for a "YYYY-MM-DD" string
  getDayOfWeekFromDateString(dateString: string): number {
    const [yearStr, monthStr, dayStr] = dateString.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);
    const day = Number(dayStr);

    return new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).getUTCDay();
  },

  // Get UTC start and end of day for a "YYYY-MM-DD" string
  getUtcDayRange(dateString: string): { startOfDay: Date; endOfDay: Date } {
    const [yearStr, monthStr, dayStr] = dateString.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);
    const day = Number(dayStr);

    const startOfDay = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
    const endOfDay = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));

    return { startOfDay, endOfDay };
  },

  // Convert a stored Date into minutes since 00:00 UTC
  toMinutesFromUtcDate(date: Date): number {
    return date.getUTCHours() * 60 + date.getUTCMinutes();
  },

  // Convert "HH:mm" string into minutes since 00:00
  timeToMinutes(time: string): number {
    const [hours = 0, minutes = 0] = time.split(":").map(Number);
    return hours * 60 + minutes;
  },

  // Convert minutes since 00:00 into "HH:mm"
  minutesToTime(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60)
      .toString()
      .padStart(2, "0");
    const minutes = (totalMinutes % 60).toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  },
};