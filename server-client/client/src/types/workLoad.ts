export interface ListWorkLoadParams {
  barberId: string;
  serviceIds: string[];
  date: string;
  slotStep?: number;
}

export interface CreateWorkLoadPayload {
  barberId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  breakStart?: string | null;
  breakEnd?: string | null;
}

export interface WorkLoadResponse {
  id: string;
  barberId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  breakStart?: string | null;
  breakEnd?: string | null;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}