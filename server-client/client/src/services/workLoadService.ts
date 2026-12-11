import { api } from "./api";
import type {
  ListWorkLoadParams,
  CreateWorkLoadPayload,
  WorkLoadResponse,
} from "@/types/workLoad";

export const workLoadService = {
  // List all configured work shifts for the /workload management page
  async listAllWorkLoads(): Promise<WorkLoadResponse[]> {
    const { data } = await api.get<WorkLoadResponse[]>("/api/barbers/work-loads");
    return data;
  },

  // Fetch available booking slots for a barber, selected services, and date
  async listWorkLoadService(params: ListWorkLoadParams): Promise<string[]> {
    const { barberId, serviceIds, date, slotStep } = params;

    const response = await api.get<string[]>("/api/availability", {
      params: {
        barberId,
        serviceIds: serviceIds?.join(",") || "",
        date,
        ...(slotStep !== undefined ? { slotStep } : {}),
      },
    });

    return response.data;
  },

  // Create a new work shift for a barber
  async create(payload: CreateWorkLoadPayload): Promise<WorkLoadResponse> {
    const { data } = await api.post<WorkLoadResponse>("/api/barbers/work-loads", payload);
    return data;
  },

  // Delete a configured work shift by ID
  async delete(id: string): Promise<void> {
    await api.delete(`/api/barbers/work-loads/${id}`);
  },
};