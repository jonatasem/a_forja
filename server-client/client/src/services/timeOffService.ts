import { api } from "./api";
import { TimeOff, CreateTimeOffProps } from "@/types/timeOff";

export const timeOffService = {
  // Cadastra um novo período de folga/ausência para o barbeiro
  async create(payload: CreateTimeOffProps): Promise<TimeOff> {
    const { data } = await api.post<TimeOff>("/api/barbers/time-offs", payload);
    return data;
  },
};