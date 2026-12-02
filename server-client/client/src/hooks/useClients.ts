'use client';

import { useState, useEffect, useCallback } from "react";
import { userService } from "@/services/userService";
import { UserSummary } from "@/services/appointmentService";

export function useClients() {
  const [clients, setClients] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClients = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await userService.getAllClients();
      setClients(data);
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao carregar clientes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  return {
    clients,
    loading,
    error,
    refetch: fetchClients,
  };
}