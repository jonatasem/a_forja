'use client';

import { useState, useCallback } from "react";
import axios from "axios";
import { createServiceService, type CreateServicePayload, type ServiceResponse } from "@/services/createService";

interface BackendErrorResponse {
  error?: string;
  details?: Record<string, string[]>;
}

export function useCreateService() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const createService = useCallback(async (payload: CreateServicePayload): Promise<ServiceResponse | null> => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      const service = await createServiceService.execute(payload);

      setSuccess(true);
      return service;
    } catch (err: unknown) {
      let message = "Erro ao criar serviço.";
      
      if (axios.isAxiosError(err)) {
        const responseData = err.response?.data as BackendErrorResponse;
        message = responseData?.error || message;

        // Se houver detalhes de erro do Zod por campo, pega o primeiro
        if (responseData?.details) {
          const firstField = Object.keys(responseData.details)[0];
          if (firstField && responseData.details[firstField]?.[0]) {
            message = responseData.details[firstField][0];
          }
        }
      }

      setError(message);
      setSuccess(false);
      return null;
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
    createService,
    resetState,
  };
}