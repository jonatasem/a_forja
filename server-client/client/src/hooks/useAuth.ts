'use client';

import { useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthContext, type AuthContextType } from "@/contexts/AuthContext";

// Base hook to access authentication state and actions
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context || !context.signIn) {
    throw new Error("useAuth precisa ser usado dentro de um AuthProvider");
  }

  return context;
};

// Guard hook for routes restricted to BARBER users
export function useRequireBarber() {
  const { user, isAuthenticated, loading, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.replace("/login");
      } else if (user?.role !== "BARBER") {
        // Non-barber users are redirected to the client area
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

// Guard hook for routes restricted to client users
export function useRequireClient() {
  const { user, isAuthenticated, loading, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.replace("/login");
      } else if (user?.role === "BARBER") {
        // Barber users are redirected to the barber management area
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