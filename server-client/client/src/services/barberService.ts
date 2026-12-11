import { api } from "./api";
import type { Barber } from "@/types/barber";

export const barberService = {
  // Fetch active barbers available for scheduling
  async getActiveBarbers(): Promise<Barber[]> {
    const { data } = await api.get<Barber[]>("/api/barbers");
    return data;
  },
};