import { api } from "./api";
import type {
  Service,
  CreateServicePayload,
  UpdateServicePayload,
} from "@/types/service";

export const serviceService = {
  // Fetch all available barbershop services
  async getAll(): Promise<Service[]> {
    const { data } = await api.get<Service[]>("/api/services");
    return data;
  },

  // Create a new service (verify route path against Fastify registration)
  async create(payload: CreateServicePayload): Promise<Service> {
    const { data } = await api.post<Service>("/api/admin/services", payload);
    return data;
  },

  // Update an existing service by ID (verify PUT vs PATCH on backend)
  async update(id: string, payload: UpdateServicePayload): Promise<Service> {
    const { data } = await api.put<Service>(`/api/admin/services/${id}`, payload);
    return data;
  },

  // Delete a service by ID
  async delete(id: string): Promise<void> {
    await api.delete(`/api/admin/services/${id}`);
  },
};