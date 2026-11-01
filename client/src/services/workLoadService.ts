import { api } from "./api";
import { ListWorkLoadParams } from "@/types/workLoad";

export const workLoadService = {
  // Lista os horários disponíveis para agendamento com base no barbeiro, serviços e data
  async listWorkLoadService(params: ListWorkLoadParams): Promise<string[]> {
    const { barberId, serviceIds, date } = params;

    const response = await api.get<string[]>("/api/availability", {
      params: {
        barberId,
        serviceIds: serviceIds.join(","),
        date,
      },
    });

    return response.data;
  },
};