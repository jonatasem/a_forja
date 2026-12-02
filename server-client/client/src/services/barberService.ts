import { api } from "./api";
import { Barber } from "@/types/barber";

export const barberService = {
  // Retorna a lista de barbeiros ativos
  async getActiveBarbers(): Promise<Barber[]> {
    const { data } = await api.get<Barber[]>("/api/barbers");
    return data;
  },
};