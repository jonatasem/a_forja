'use client';

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { userService } from "@/services/userService";
import type { UserSummary } from "@/services/appointmentService";

interface ApiErrorResponse {
  error?: string;
  message?: string;
}

function getClientErrorMessage(err: unknown): string {
  const fallback = "Erro ao carregar clientes.";

  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    return err.response?.data?.error ?? err.response?.data?.message ?? fallback;
  }

  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }

  return fallback;
}

// Custom hook to fetch and manage client list state
export function useClients() {
  const [clients, setClients] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch registered clients from the API
  const fetchClients = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await userService.getAllClients();
      setClients(data);
      return data;
    } catch (err: unknown) {
      setError(getClientErrorMessage(err));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Load initial clients on mount and guard against updates after unmount
  useEffect(() => {
    let isMounted = true;

    async function loadInitialClients() {
      try {
        setLoading(true);
        setError(null);
        const data = await userService.getAllClients();

        if (isMounted) {
          setClients(data);
        }
      } catch (err: unknown) {
        if (isMounted) {
          setError(getClientErrorMessage(err));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadInitialClients();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    clients,
    loading,
    error,
    refetch: fetchClients,
  };
}