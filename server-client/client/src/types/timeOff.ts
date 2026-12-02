export interface TimeOff {
  id: string;
  barberId: string;
  startTime: string;
  endTime: string;
}

export interface CreateTimeOffProps {
  barberId: string;
  startTime: string;
  endTime: string;
}