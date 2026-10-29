export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Service {
  id: string;
  name: string;
  price: number;
  durationInMinutes: number;
}

export interface Appointment {
  id: string;
  date: string;
  userId: string;
  barberId: string;
  serviceId: string;
  user?: User;
  service?: Service;
  createdAt: string;
}

// Payload para criar um novo agendamento
export interface CreateAppointmentDTO {
  date: string;
  serviceId: string;
  barberId: string;
}
