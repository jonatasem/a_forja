import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { barberService } from "../services/barberService";
import type { Barber } from "@/types/barber";

interface ApiErrorResponse {
  error?: string;
  message?: string;
}

function getBarberErrorMessage(err: unknown): string {
  const fallback = "Não foi possível carregar a lista de barbeiros.";

  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    return err.response?.data?.error ?? err.response?.data?.message ?? fallback;
  }

  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }

  return fallback;
}

// Custom hook to load and manage active barbers state
export function useBarber() {
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Manual refetch handler memoized for safe use in effects and event handlers
  const fetchBarbers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await barberService.getActiveBarbers();
      setBarbers(data);
      return data;
    } catch (err: unknown) {
      console.error("Erro ao carregar barbeiros:", err);
      setError(getBarberErrorMessage(err));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Load barbers on mount and guard state updates if component unmounts
  useEffect(() => {
    let isMounted = true;

    async function loadInitialBarbers() {
      try {
        setLoading(true);
        setError(null);

        const data = await barberService.getActiveBarbers();

        if (isMounted) {
          setBarbers(data);
        }
      } catch (err: unknown) {
        console.error("Erro ao carregar barbeiros:", err);
        if (isMounted) {
          setError(getBarberErrorMessage(err));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadInitialBarbers();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    barbers,
    loading,
    error,
    refetch: fetchBarbers,
  };
}