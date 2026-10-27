'use client';

import { useState, useEffect, useCallback } from "react";
import { serviceService, ServiceItem, UpdateServicePayload } from "@/services/serviceService";
import axios from "axios";

export function useServiceServices() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await serviceService.getAll();
      setServices(data);
    } catch (err: unknown) {
      let message = "Erro ao carregar serviços.";
      if (axios.isAxiosError(err)) {
        message = err.response?.data?.error || message;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const updateService = async (id: string, payload: UpdateServicePayload) => {
    try {
      setError(null);
      const updated = await serviceService.update(id, payload);
      setServices((prev) => prev.map((s) => (s.id === id ? updated : s)));
      return true;
    } catch (err: unknown) {
      let message = "Erro ao atualizar serviço.";
      if (axios.isAxiosError(err)) {
        message = err.response?.data?.error || message;
      }
      setError(message);
      return false;
    }
  };

  const removeService = async (id: string) => {
    try {
      setError(null);
      await serviceService.delete(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
      return true;
    } catch (err: unknown) {
      let message = "Erro ao excluir serviço.";
      if (axios.isAxiosError(err)) {
        message = err.response?.data?.error || message;
      }
      setError(message);
      return false;
    }
  };

  return {
    services,
    loading,
    error,
    refetch: fetchServices,
    updateService,
    removeService,
  };
}