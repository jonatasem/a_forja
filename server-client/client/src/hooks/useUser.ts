'use client';

import { useState, useCallback } from 'react';
import axios from 'axios';
import { userService } from '../services/userService';
import type { CreateUserRequest, UserResponse } from '@/types/user';

// Flexible error shape covering Fastify/Zod validation and API responses
interface BackendErrorResponse {
  error?: string;
  message?: string;
  details?: Record<string, string[]>;
}

function getCreateUserErrorMessage(err: unknown): string {
  const fallback = 'Erro ao cadastrar usuário.';

  if (axios.isAxiosError<BackendErrorResponse>(err)) {
    const responseData = err.response?.data;
    let errorMessage = responseData?.error ?? responseData?.message;

    if (!errorMessage && responseData?.details) {
      const firstField = Object.keys(responseData.details)[0];
      if (firstField && responseData.details[firstField]?.[0]) {
        errorMessage = responseData.details[firstField][0];
      }
    }

    return errorMessage ?? fallback;
  }

  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }

  return fallback;
}

// Custom hook to register a new user and manage creation feedback state
export function useCreateUser() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdUser, setCreatedUser] = useState<UserResponse | null>(null);

  // Submit registration payload to the backend
  const handleCreateUser = useCallback(
    async (data: CreateUserRequest): Promise<UserResponse | null> => {
      setLoading(true);
      setError(null);

      try {
        const user = await userService.createUser(data);
        setCreatedUser(user);
        return user;
      } catch (err: unknown) {
        setError(getCreateUserErrorMessage(err));
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Reset hook state back to initial values
  const resetState = useCallback(() => {
    setLoading(false);
    setError(null);
    setCreatedUser(null);
  }, []);

  return {
    handleCreateUser,
    loading,
    error,
    createdUser,
    resetState,
  };
}