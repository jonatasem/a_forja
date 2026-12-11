import { api } from "./api";

export type AppointmentStatus = "PENDING" | "CONFIRMED" | "FINISHED" | "CANCELED";

export interface ServiceItem {
  id: string;
  name: string;
  price: number;
  duration: number;
}

export interface UserSummary {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  avatar?: string | null;
  createdAt?: string;
}

export interface Appointment {
  id: string;
  date: string;
  status: AppointmentStatus;
  barberId: string;
  clientId: string;
  services: ServiceItem[];
  client: UserSummary;
  barber: UserSummary;
  createdAt?: string;
  updatedAt?: string;
}

export interface GetAppointmentsFilters {
  status?: AppointmentStatus;
  date?: string;
  barberId?: string;
  clientId?: string;
}

export interface CreateAppointmentPayload {
  barberId: string;
  serviceIds: string[];
  date: string;
}

export interface UpdateAppointmentStatusPayload {
  appointmentId: string;
  status: AppointmentStatus;
}

export const appointmentService = {
  // Fetch appointments with optional query filters
  async getAll(filters?: GetAppointmentsFilters): Promise<Appointment[]> {
    const { data } = await api.get<Appointment[]>("/api/appointments", {
      params: filters,
    });
    return data;
  },

  // Create a new appointment for one or more selected services
  async create(payload: CreateAppointmentPayload): Promise<Appointment> {
    const { data } = await api.post<Appointment>("/api/appointments", payload);
    return data;
  },

  // Update appointment status (check route path against Fastify registration)
  async updateStatus({
    appointmentId,
    status,
  }: UpdateAppointmentStatusPayload): Promise<Appointment> {
    const { data } = await api.patch<Appointment>("/api/admin/appointments/status", {
      appointmentId,
      status,
    });
    return data;
  },
};