import { useState, useCallback } from "react";
import axios from "axios";
import {
  appointmentService,
  type Appointment,
  type GetAppointmentsFilters,
  type CreateAppointmentPayload,
  type UpdateAppointmentStatusPayload,
} from "../services/appointmentService";

interface ApiErrorResponse {
  error?: string;
  message?: string;
}

export function useAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Extract a readable message from Axios or standard Error instances
  const handleError = useCallback((err: unknown, defaultMessage: string) => {
    let message = defaultMessage;

    if (axios.isAxiosError<ApiErrorResponse>(err)) {
      message =
        err.response?.data?.error ??
        err.response?.data?.message ??
        defaultMessage;
    } else if (err instanceof Error && err.message.trim().length > 0) {
      message = err.message;
    }

    setError(message);
    setSuccess(false);
    return message;
  }, []);

  // Reset feedback flags before or after actions
  const resetState = useCallback(() => {
    setError(null);
    setSuccess(false);
  }, []);

  // Fetch appointments applying optional query filters
  const fetchAppointments = useCallback(
    async (filters?: GetAppointmentsFilters) => {
      try {
        setLoading(true);
        setError(null);

        const data = await appointmentService.getAll(filters);
        setAppointments(data);
        return data;
      } catch (err: unknown) {
        handleError(err, "Não foi possível carregar os agendamentos.");
        return [];
      } finally {
        setLoading(false);
      }
    },
    [handleError]
  );

  // Create a new appointment for one or more services
  const createAppointment = useCallback(
    async (payload: CreateAppointmentPayload): Promise<boolean> => {
      try {
        setLoading(true);
        setError(null);
        setSuccess(false);

        await appointmentService.create(payload);

        setSuccess(true);
        return true;
      } catch (err: unknown) {
        handleError(err, "Não foi possível realizar o agendamento.");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [handleError]
  );

  // Update status and sync the updated record in local state
  const updateAppointmentStatus = useCallback(
    async (payload: UpdateAppointmentStatusPayload): Promise<boolean> => {
      try {
        setLoading(true);
        setError(null);
        setSuccess(false);

        const updated = await appointmentService.updateStatus(payload);

        setAppointments((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );

        setSuccess(true);
        return true;
      } catch (err: unknown) {
        handleError(err, "Não foi possível atualizar o status do agendamento.");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [handleError]
  );

  // Mark an appointment as CANCELED and update local state
  const cancelAppointment = useCallback(
    async (appointmentId: string): Promise<boolean> => {
      try {
        setLoading(true);
        setError(null);
        setSuccess(false);

        const updated = await appointmentService.updateStatus({
          appointmentId,
          status: "CANCELED",
        });

        setAppointments((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );

        setSuccess(true);
        return true;
      } catch (err: unknown) {
        handleError(err, "Não foi possível cancelar o agendamento.");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [handleError]
  );

  return {
    appointments,
    loading,
    error,
    success,
    fetchAppointments,
    createAppointment,
    updateAppointmentStatus,
    cancelAppointment,
    resetState,
  };
}