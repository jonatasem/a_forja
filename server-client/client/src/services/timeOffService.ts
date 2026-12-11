import { api } from "./api";
import type { TimeOff, CreateTimeOffProps } from "@/types/timeOff";

export const timeOffService = {
  // Create a time-off block for a barber
  async create(payload: CreateTimeOffProps): Promise<TimeOff> {
    const { data } = await api.post<TimeOff>("/api/barbers/time-offs", payload);
    return data;
  },
};