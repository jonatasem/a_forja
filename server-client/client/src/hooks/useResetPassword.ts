'use client';

import { useState, useCallback } from 'react';
import axios from 'axios';
import { resetPasswordService } from '../services/resetPasswordService';
import type { ForgotPasswordRequest, ResetPasswordRequest } from '@/types/auth';

interface BackendErrorResponse {
  error?: string;
  message?: string;
}

function getResetErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<BackendErrorResponse>(err)) {
    return err.response?.data?.error ?? err.response?.data?.message ?? fallback;
  }

  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }

  return fallback;
}

// Custom hook managing the two-step password recovery and reset flow
export function useResetPassword() {
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Stores reset token when returned by the API
  const [token, setToken] = useState<string>('');

  // Step 1: request password reset instructions/token
  const handleForgotPassword = useCallback(
    async (data: ForgotPasswordRequest): Promise<boolean> => {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);

      try {
        const response = await resetPasswordService.forgotPassword(data);
        setSuccessMessage(response.message);

        if (response.token) {
          setToken(response.token);
        }

        setStep('reset');
        return true;
      } catch (err: unknown) {
        setError(
          getResetErrorMessage(err, 'Erro ao solicitar recuperação de senha.')
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Step 2: submit reset token and new password
  const handleResetPassword = useCallback(
    async (data: ResetPasswordRequest): Promise<boolean> => {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);

      try {
        const response = await resetPasswordService.resetPassword(data);
        setSuccessMessage(response.message);
        return true;
      } catch (err: unknown) {
        setError(getResetErrorMessage(err, 'Erro ao redefinir a senha.'));
        return false;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Reset hook state back to initial request step
  const resetState = useCallback(() => {
    setStep('request');
    setError(null);
    setSuccessMessage(null);
    setToken('');
    setLoading(false);
  }, []);

  return {
    step,
    setStep,
    token,
    setToken,
    loading,
    error,
    successMessage,
    handleForgotPassword,
    handleResetPassword,
    resetState,
  };
}