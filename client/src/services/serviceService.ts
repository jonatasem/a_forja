import { api } from "./api";

export interface ServiceItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  duration: number;
  active: boolean;
}

export interface UpdateServicePayload {
  name: string;
  description: string;
  price: number;
  duration: number;
}

export const serviceService = {
  async getAll(): Promise<ServiceItem[]> {
    const { data } = await api.get("/api/services"); // Ou sua rota correspondente de serviços
    return data;
  },

  async update(id: string, payload: UpdateServicePayload): Promise<ServiceItem> {
    const { data } = await api.put(`/api/admin/services/${id}`, payload);
    return data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/api/admin/services/${id}`);
  },
};