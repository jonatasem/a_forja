import { api } from "./api";

export interface CreateServicePayload {
  name: string;
  description: string;
  price: number;
  duration: number;
}

export interface ServiceResponse {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  active: boolean;
  createdAt: string;
}

export const createServiceService = {
  async execute(payload: CreateServicePayload): Promise<ServiceResponse> {
    const { data } = await api.post<ServiceResponse>("/api/admin/services", payload);
    return data;
  },
};