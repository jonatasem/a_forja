import { api } from "./api";

export interface CreateTimeOffProps {
  barberId: string;
  startTime: string; // Formato ISO ou string de data/hora
  endTime: string;   // Formato ISO ou string de data/hora
}

export interface TimeOff {
  id: string;
  barberId: string;
  startTime: string;
  endTime: string;
}

export const timeOffService = {
  async create(payload: CreateTimeOffProps): Promise<TimeOff> {
    const { data } = await api.post("/api/barbers/time-offs", payload);
    return data;
  },
};