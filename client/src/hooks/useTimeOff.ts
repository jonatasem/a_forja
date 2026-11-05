import { useState, useCallback } from "react";
import axios from "axios";
import { timeOffService } from "@/services/timeOffService";
import { CreateTimeOffProps } from "@/types/timeOff";

export function useTimeOff() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const createTimeOff = useCallback(async (payload: CreateTimeOffProps): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      await timeOffService.create(payload);

      setSuccess(true);
      return true;
    } catch (err: unknown) {
      let message = "Não foi possível criar o bloqueio na agenda.";
      if (axios.isAxiosError(err)) {
        message = err.response?.data?.error || err.response?.data?.message || message;
      }
      setError(message);
      setSuccess(false);
      return false;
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
    createTimeOff,
    resetState,
  };
}