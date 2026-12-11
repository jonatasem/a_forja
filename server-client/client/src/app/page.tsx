'use client';

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  // Wait for auth initialization before redirecting to avoid premature navigation flashes
  useEffect(() => {
    if (loading) return;

    if (isAuthenticated) {
      router.replace("/client");
    } else {
      router.replace("/login");
    }
  }, [isAuthenticated, loading, router]);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center space-y-3">
      <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-xs font-semibold text-slate-400 animate-pulse">
        Carregando A Forja...
      </p>
    </div>
  );
}