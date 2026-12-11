'use client';

import { useState, useCallback } from "react";
import axios from "axios";
import { timeOffService } from "@/services/timeOffService";
import type { CreateTimeOffProps } from "@/types/timeOff";

interface ApiErrorResponse {
  error?: string;
  message?: string;
}

function getTimeOffErrorMessage(err: unknown): string {
  const fallback = "Não foi possível criar o bloqueio na agenda.";

  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    return err.response?.data?.error ?? err.response?.data?.message ?? fallback;
  }

  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }

  return fallback;
}

// Custom hook to create barber time-off blocks and manage feedback state
export function useTimeOff() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Create a new time-off schedule block
  const createTimeOff = useCallback(
    async (payload: CreateTimeOffProps): Promise<boolean> => {
      try {
        setLoading(true);
        setError(null);
        setSuccess(false);

        await timeOffService.create(payload);

        setSuccess(true);
        return true;
      } catch (err: unknown) {
        setError(getTimeOffErrorMessage(err));
        setSuccess(false);
        return false;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Clear error and success flags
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