'use client';

import { useState, useCallback } from "react";
import axios from "axios";
import { workLoadService } from "@/services/workLoadService";
import type {
  CreateWorkLoadPayload,
  WorkLoadResponse,
} from "@/types/workLoad";

interface ApiErrorResponse {
  error?: string;
  message?: string;
}

function getWorkLoadErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    return err.response?.data?.error ?? err.response?.data?.message ?? fallback;
  }

  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }

  return fallback;
}

// Custom hook to manage barber work shifts (/workload) and available booking slots
export function useWorkLoad(barberId?: string, serviceIds: string[] = []) {
  const [workLoads, setWorkLoads] = useState<WorkLoadResponse[]>([]);
  const [hours, setHours] = useState<string[]>([]);
  const [date, setDate] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const serviceIdsKey = serviceIds.join(",");

  // 1. Fetch configured work shifts for the /workload management screen
  const fetchWorkLoads = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await workLoadService.listAllWorkLoads();
      setWorkLoads(data);
      return data;
    } catch (err: unknown) {
      console.error("Erro ao buscar horários de expediente:", err);
      setError(
        getWorkLoadErrorMessage(err, "Erro ao buscar horários de expediente.")
      );
      setWorkLoads([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Fetch available slots for appointment booking based on date, barber, and services
  const handleSearch = useCallback(
    async (
      selectedDate: string,
      targetBarberId?: string,
      targetServiceIds?: string[]
    ) => {
      const bId = targetBarberId ?? barberId;
      const sIds =
        targetServiceIds ?? (serviceIdsKey ? serviceIdsKey.split(",") : []);

      if (!selectedDate || !bId || sIds.length === 0) {
        setHours([]);
        return [];
      }

      setDate(selectedDate);
      setLoading(true);
      setError(null);

      try {
        const data = await workLoadService.listWorkLoadService({
          barberId: bId,
          serviceIds: sIds,
          date: selectedDate,
        });
        setHours(data);
        return data;
      } catch (err: unknown) {
        console.error("Erro ao buscar carga de horários disponíveis:", err);
        setError(
          getWorkLoadErrorMessage(
            err,
            "Erro ao buscar horários disponíveis."
          )
        );
        setHours([]);
        return [];
      } finally {
        setLoading(false);
      }
    },
    [barberId, serviceIdsKey]
  );

  // 3. Create a new work shift and refresh configured shifts
  const createWorkLoad = useCallback(
    async (payload: CreateWorkLoadPayload): Promise<boolean> => {
      try {
        setActionLoading(true);
        setError(null);
        setSuccess(false);

        await workLoadService.create(payload);
        setSuccess(true);
        await fetchWorkLoads();
        return true;
      } catch (err: unknown) {
        setError(
          getWorkLoadErrorMessage(err, "Erro ao cadastrar horário de trabalho.")
        );
        setSuccess(false);
        return false;
      } finally {
        setActionLoading(false);
      }
    },
    [fetchWorkLoads]
  );

  // 4. Delete a work shift by ID and update local state
  const deleteWorkLoad = useCallback(async (id: string): Promise<boolean> => {
    try {
      setActionLoading(true);
      setError(null);
      setSuccess(false);

      await workLoadService.delete(id);
      setWorkLoads((prev) => prev.filter((item) => item.id !== id));
      setSuccess(true);
      return true;
    } catch (err: unknown) {
      setError(getWorkLoadErrorMessage(err, "Erro ao deletar horário."));
      setSuccess(false);
      return false;
    } finally {
      setActionLoading(false);
    }
  }, []);

  // Reset feedback flags
  const resetState = useCallback(() => {
    setError(null);
    setSuccess(false);
  }, []);

  return {
    workLoads,
    hours,
    date,
    setDate,
    loading,
    actionLoading,
    error,
    success,
    fetchWorkLoads,
    handleSearch,
    createWorkLoad,
    deleteWorkLoad,
    resetState,
  };
}