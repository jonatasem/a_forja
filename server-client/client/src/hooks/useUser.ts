import { useState } from 'react';
import { AxiosError } from 'axios';
import {
  userService
} from '../services/userService';

import { CreateUserRequest, UserResponse } from '@/types/user';

// Tipagem flexível para cobrir os formatos do seu backend Fastify/Zod
interface BackendErrorResponse {
  error?: string;
  message?: string;
  details?: Record<string, string[]>;
}

export function useCreateUser() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdUser, setCreatedUser] = useState<UserResponse | null>(null);

  const handleCreateUser = async (data: CreateUserRequest) => {
    setLoading(true);
    setError(null);

    try {
      const user = await userService.createUser(data);
      setCreatedUser(user);
      return user;
    } catch (err) {
      const apiError = err as AxiosError<BackendErrorResponse>;
      const responseData = apiError.response?.data;

      let errorMessage = responseData?.error || responseData?.message;

      if (!errorMessage && responseData?.details) {
        const firstField = Object.keys(responseData.details)[0];
        if (firstField && responseData.details[firstField]?.[0]) {
          errorMessage = responseData.details[firstField][0];
        }
      }

      // Se nenhum campo existir no JSON, cai na mensagem genérica
      setError(errorMessage || 'Erro ao cadastrar usuário.');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const resetState = () => {
    setLoading(false);
    setError(null);
    setCreatedUser(null);
  };

  return {
    handleCreateUser,
    loading,
    error,
    createdUser,
    resetState,
  };
}
