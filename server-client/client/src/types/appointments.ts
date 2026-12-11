export type AppointmentStatus = "PENDING" | "CONFIRMED" | "FINISHED" | "CANCELED";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role?: string;
}

export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number;
  active?: boolean;
}

export interface Appointment {
  id: string;
  date: string;
  status: AppointmentStatus;
  clientId: string;
  barberId: string;
  serviceIds: string[];
  client?: User;
  barber?: User;
  services?: Service[];
  createdAt: string;
  updatedAt?: string;
}

// Payload aligned with CreateAppointmentService
export interface CreateAppointmentDTO {
  date: string;
  serviceIds: string[];
  barberId: string;
}