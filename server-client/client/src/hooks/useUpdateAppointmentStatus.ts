'use client';

import { useState, useCallback } from "react";
import axios from "axios";
import {
  appointmentService,
  type UpdateAppointmentStatusPayload,
  type Appointment,
} from "@/services/appointmentService";

interface ApiErrorResponse {
  error?: string;
  message?: string;
}

function getStatusUpdateErrorMessage(err: unknown): string {
  const fallback = "Não foi possível atualizar o status do agendamento.";

  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    return err.response?.data?.error ?? err.response?.data?.message ?? fallback;
  }

  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }

  return fallback;
}

// Custom hook to update appointment status independently of list state
export function useUpdateAppointmentStatus() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Trigger status change on backend and return updated appointment
  const updateStatus = useCallback(
    async (payload: UpdateAppointmentStatusPayload): Promise<Appointment | null> => {
      try {
        setLoading(true);
        setError(null);
        setSuccess(false);

        const updatedAppointment = await appointmentService.updateStatus(payload);

        setSuccess(true);
        return updatedAppointment;
      } catch (err: unknown) {
        setError(getStatusUpdateErrorMessage(err));
        setSuccess(false);
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Clear feedback flags
  const resetState = useCallback(() => {
    setError(null);
    setSuccess(false);
  }, []);

  return {
    loading,
    error,
    success,
    updateStatus,
    resetState,
  };
}