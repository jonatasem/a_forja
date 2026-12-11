'use client';

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { serviceService } from "@/services/serviceService";
import type {
  Service,
  CreateServicePayload,
  UpdateServicePayload,
} from "@/types/service";

interface BackendErrorResponse {
  error?: string;
  message?: string;
  details?: Record<string, string[]>;
}

function getServiceErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<BackendErrorResponse>(err)) {
    return err.response?.data?.error ?? err.response?.data?.message ?? fallback;
  }

  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }

  return fallback;
}

// Custom hook to fetch and manage barbershop services
export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Fetch all available services
  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await serviceService.getAll();
      setServices(data);
      return data;
    } catch (err: unknown) {
      console.error("Erro ao carregar serviços:", err);
      setError(getServiceErrorMessage(err, "Não foi possível carregar a lista de serviços."));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Create a new service and append it to local state
  const createService = useCallback(
    async (payload: CreateServicePayload): Promise<Service | null> => {
      try {
        setActionLoading(true);
        setError(null);
        setSuccess(false);

        const newService = await serviceService.create(payload);
        setServices((prev) => [...prev, newService]);
        setSuccess(true);
        return newService;
      } catch (err: unknown) {
        setError(getServiceErrorMessage(err, "Erro ao criar serviço."));
        setSuccess(false);
        return null;
      } finally {
        setActionLoading(false);
      }
    },
    []
  );

  // Update an existing service and sync local list state
  const updateService = useCallback(
    async (id: string, payload: UpdateServicePayload): Promise<Service | null> => {
      try {
        setActionLoading(true);
        setError(null);
        setSuccess(false);

        const updated = await serviceService.update(id, payload);
        setServices((prev) => prev.map((s) => (s.id === id ? updated : s)));
        setSuccess(true);
        return updated;
      } catch (err: unknown) {
        console.error("Erro ao atualizar serviço:", err);
        setError(getServiceErrorMessage(err, "Erro ao atualizar serviço."));
        setSuccess(false);
        return null;
      } finally {
        setActionLoading(false);
      }
    },
    []
  );

  // Delete a service by ID and remove it from local state
  const removeService = useCallback(async (id: string): Promise<boolean> => {
    try {
      setActionLoading(true);
      setError(null);
      setSuccess(false);

      await serviceService.delete(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
      setSuccess(true);
      return true;
    } catch (err: unknown) {
      console.error("Erro ao excluir serviço:", err);
      setError(getServiceErrorMessage(err, "Erro ao excluir serviço."));
      setSuccess(false);
      return false;
    } finally {
      setActionLoading(false);
    }
  }, []);

  // Load initial services on mount and avoid updating state after unmount
  useEffect(() => {
    let isMounted = true;

    async function loadInitialServices() {
      try {
        setLoading(true);
        setError(null);
        const data = await serviceService.getAll();

        if (isMounted) {
          setServices(data);
        }
      } catch (err: unknown) {
        console.error("Erro ao carregar serviços:", err);
        if (isMounted) {
          setError(
            getServiceErrorMessage(err, "Não foi possível carregar a lista de serviços.")
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadInitialServices();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    services,
    loading,
    actionLoading,
    error,
    success,
    refetch: fetchServices,
    createService,
    updateService,
    removeService,
  };
}