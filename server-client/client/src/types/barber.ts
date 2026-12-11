export type BarberRole = "BARBER";

export interface Barber {
  id: string;
  name: string;
  role: BarberRole | string;
  status?: string;
  phone?: string | null;
}