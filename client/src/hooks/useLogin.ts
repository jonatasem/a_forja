'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/utils/getErrorMessage";

export function useLogin() {
  const { checkNumberPhone, signIn } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState<1 | 2>(1);
  const [numberPhone, setNumberPhone] = useState("");
  const [password, setPassword] = useState("");
  const [collaboratorName, setCollaboratorName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pré-carrega as rotas para acelerar a transição
  useEffect(() => {
    router.prefetch("/admin");
    router.prefetch("/client");
  }, [router]);

  const handleCheckNumberPhone = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!numberPhone.trim() || isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      const data = await checkNumberPhone(numberPhone.trim());
      setCollaboratorName(data.name);
      setStep(2);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Erro ao verificar telefone."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!password.trim() || isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      const loggedUser = await signIn(numberPhone.trim(), password);
      const userRole = loggedUser?.role?.toUpperCase();

      if (userRole === "BARBER" || userRole === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/client");
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Senha incorreta."));
      setIsSubmitting(false);
    }
  };

  const handleBackToStep1 = () => {
    if (isSubmitting) return;
    setStep(1);
    setPassword("");
    setCollaboratorName("");
    setError("");
  };

  return {
    step,
    numberPhone,
    setNumberPhone,
    password,
    setPassword,
    collaboratorName,
    error,
    isSubmitting,
    handleCheckNumberPhone,
    handleLogin,
    handleBackToStep1,
  };
}