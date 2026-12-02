import { api } from "./api";
import { 
  Service, 
  CreateServicePayload, 
  UpdateServicePayload 
} from "@/types/service";

export const serviceService = {
  // Lista todos os serviços disponíveis 
  async getAll(): Promise<Service[]> {
    const { data } = await api.get<Service[]>("/api/services");
    return data;
  },

  // Cria um novo serviço (Admin)
  async create(payload: CreateServicePayload): Promise<Service> {
    const { data } = await api.post<Service>("/api/admin/services", payload);
    return data;
  },

  // Atualiza um serviço existente (Admin)
  async update(id: string, payload: UpdateServicePayload): Promise<Service> {
    const { data } = await api.put<Service>(`/api/admin/services/${id}`, payload);
    return data;
  },

  // Remove um serviço (Admin)
  async delete(id: string): Promise<void> {
    await api.delete(`/api/admin/services/${id}`);
  },
};