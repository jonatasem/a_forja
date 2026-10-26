'use client';

import { useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthContext, type AuthContextType } from "@/contexts/AuthContext";

// Hook base para aceder ao contexto de autenticação
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth precisa de ser usado dentro de um AuthProvider");
  }

  return context;
};

// Hook para proteger rotas exclusivas de Barbeiro/Admin (/dashboard/admin)
export function useRequireAdmin() {
  const { user, isAuthenticated, loading, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.replace("/login");
      } else if (user?.role !== "BARBER" && user?.role !== "ADMIN") {
        // Se for cliente comum tentando entrar no painel admin, joga para o client
        router.replace("/client");
      }
    }
  }, [isAuthenticated, loading, user, router]);

  return {
    user,
    isAuthenticated,
    loading: loading || !isAuthenticated,
    signOut,
  };
}

// Hook para proteger rotas exclusivas de Clientes (/dashboard/client)
export function useRequireClient() {
  const { user, isAuthenticated, loading, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.replace("/login");
      } else if (user?.role === "BARBER" || user?.role === "ADMIN") {
        // Se for barbeiro/admin tentando entrar no painel do cliente, joga para o admin
        router.replace("/admin");
      }
    }
  }, [isAuthenticated, loading, user, router]);

  return {
    user,
    isAuthenticated,
    loading: loading || !isAuthenticated,
    signOut,
  };
}