'use client';

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { serviceService } from "@/services/serviceService";
import { type Service, type CreateServicePayload, type UpdateServicePayload } from "@/types/service";

interface BackendErrorResponse {
  error?: string;
  details?: Record<string, string[]>;
}

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await serviceService.getAll();
      setServices(data);
    } catch (err) {
      console.error("Erro ao carregar serviços:", err);
      setError("Não foi possível carregar a lista de serviços.");
    } finally {
      setLoading(false);
    }
  }, []);

  const createService = useCallback(async (payload: CreateServicePayload): Promise<Service | null> => {
    try {
      setActionLoading(true);
      setError(null);
      setSuccess(false);

      const newService = await serviceService.create(payload);
      setSuccess(true);
      setServices((prev) => [...prev, newService]);
      return newService;
    } catch (err: unknown) {
      let message = "Erro ao criar serviço.";
      if (axios.isAxiosError(err)) {
        const responseData = err.response?.data as BackendErrorResponse;
        message = responseData?.error || message;
      }
      setError(message);
      setSuccess(false);
      return null;
    } finally {
      setActionLoading(false);
    }
  }, []);

  const updateService = useCallback(async (id: string, payload: UpdateServicePayload): Promise<Service | null> => {
    try {
      setActionLoading(true);
      setError(null);
      const updated = await serviceService.update(id, payload);
      setServices((prev) => prev.map((s) => (s.id === id ? updated : s)));
      return updated;
    } catch (err) {
      console.error("Erro ao atualizar serviço:", err);
      return null;
    } finally {
      setActionLoading(false);
    }
  }, []);

  const removeService = useCallback(async (id: string): Promise<boolean> => {
    try {
      setActionLoading(true);
      await serviceService.delete(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
      return true;
    } catch (err) {
      console.error("Erro ao excluir serviço:", err);
      return false;
    } finally {
      setActionLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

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