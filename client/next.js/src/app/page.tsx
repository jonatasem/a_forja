'use client';

import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

   useEffect(() => {
    // Aguarda o carregamento inicial da autenticação para evitar redirecionamentos prematuros
    if (!loading) {
      if (isAuthenticated) {
        router.replace("/dashboard"); 
      } else {
        router.replace("/login");
      }
    }
  }, [isAuthenticated, loading, router]);

  return (
   <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center space-y-3">
      <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-xs font-semibold text-slate-400 animate-pulse">
        A carregar A Forja...
      </p>
    </div>
  );
}
