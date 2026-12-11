export interface TimeOff {
  id: string;
  barberId: string;
  startTime: string;
  endTime: string;
}

export interface CreateTimeOffPayload {
  barberId: string;
  startTime: string;
  endTime: string;
}

export type CreateTimeOffProps = CreateTimeOffPayload;