'use client';

import { useState, useCallback } from "react";
import axios from "axios";
import { appointmentService, type UpdateAppointmentStatusPayload, type Appointment } from "@/services/appointmentService";

export function useUpdateAppointmentStatus() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const updateStatus = useCallback(async (payload: UpdateAppointmentStatusPayload): Promise<Appointment | null> => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      const updatedAppointment = await appointmentService.updateStatus(payload);

      setSuccess(true);
      return updatedAppointment;
    } catch (err: unknown) {
      let message = "Não foi possível atualizar o status do agendamento.";
      if (axios.isAxiosError(err)) {
        message = err.response?.data?.error || err.response?.data?.message || message;
      }
      setError(message);
      setSuccess(false);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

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