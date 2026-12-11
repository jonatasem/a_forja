export interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
  duration: number;
  active: boolean;
  createdAt?: string;
}

export interface CreateServicePayload {
  name: string;
  description?: string;
  price: number;
  duration: number;
}

export interface UpdateServicePayload {
  name: string;
  description?: string;
  price: number;
  duration: number;
  active?: boolean;
}