import { api } from "./api";
import { ListWorkLoadParams, CreateWorkLoadPayload, WorkLoadResponse } from "@/types/workLoad";

export const workLoadService = {
  // Lista todos os horários de expediente cadastrados (para a página de gestão /workload)
  async listAllWorkLoads(): Promise<any[]> {
    const { data } = await api.get("/api/barbers/work-loads");
    return data;
  },

  // Lista os horários disponíveis para agendamento com base no barbeiro, serviços e data
  async listWorkLoadService(params: ListWorkLoadParams): Promise<string[]> {
    const { barberId, serviceIds, date } = params;

    const response = await api.get<string[]>("/api/availability", {
      params: {
        barberId,
        serviceIds: serviceIds?.join(",") || "",
        date,
      },
    });

    return response.data;
  },

  // Cadastra um novo horário de trabalho/expediente para o barbeiro
  async create(payload: CreateWorkLoadPayload): Promise<WorkLoadResponse> {
    const { data } = await api.post<WorkLoadResponse>("/api/barbers/work-loads", payload);
    return data;
  },

  // Deleta um horário de expediente pelo ID
  async delete(id: string): Promise<void> {
    await api.delete(`/api/barbers/work-loads/${id}`);
  },
};