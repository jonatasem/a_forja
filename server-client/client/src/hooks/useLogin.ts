'use client';

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/utils/getErrorMessage";

// Custom hook managing the two-step phone verification and login flow
export function useLogin() {
  const { checkNumberPhone, signIn } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState<1 | 2>(1);
  const [numberPhone, setNumberPhone] = useState("");
  const [password, setPassword] = useState("");
  const [collaboratorName, setCollaboratorName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Prefetch destination routes to speed up post-login navigation
  useEffect(() => {
    router.prefetch("/admin");
    router.prefetch("/client");
  }, [router]);

  // Step 1: check if phone number exists and fetch user/collaborator name
  const handleCheckNumberPhone = async (e: FormEvent<HTMLFormElement>) => {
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

  // Step 2: authenticate user and redirect based on role
  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!password.trim() || isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      const loggedUser = await signIn(numberPhone.trim(), password);
      const userRole = loggedUser?.role?.toUpperCase();

      if (userRole === "BARBER") {
        router.push("/admin");
      } else {
        router.push("/client");
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Senha incorreta."));
      setIsSubmitting(false);
    }
  };

  // Return to step 1 and clear sensitive/transient step-2 state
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