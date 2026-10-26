'use client';

import { useState, useEffect } from "react";
import { useRequireAdmin } from "@/hooks/useAuth";
import Image from "next/image";
import { LogOut, Calendar, Users, Scissors, ShieldAlert, Loader2 } from "lucide-react";
import logoImg from "@/assets/logo.png";

export default function AdminDashboardPage() {
  const { user, loading, signOut } = useRequireAdmin();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted || loading) {
    return (
      <div className="min-h-screen bg-[#070708] text-white flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          A carregar painel administrativo...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070708] text-white font-sans selection:bg-amber-500 selection:text-black">
      
      {/* HEADER DO ADMIN */}
      <header className="bg-[#0c0c0e] border-b border-amber-500/20 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Image src={logoImg} alt="A Forja" width={120} height={45} className="h-10 w-auto object-contain" />
          <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-[10px] font-bold text-amber-400 uppercase tracking-wider">
            Painel do Barbeiro / Admin
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-white">{user?.name}</p>
            <p className="text-[10px] text-amber-400 uppercase">{user?.role}</p>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 text-xs font-bold uppercase transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sair
          </button>
        </div>
      </header>

      {/* CONTEÚDO DA GESTÃO */}
      <main className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-white">Gestão de Atendimentos</h1>
          <p className="text-xs text-zinc-400 mt-1">Consulte todos os agendamentos da barbearia e controle o fluxo de clientes.</p>
        </div>

        {/* Cards de Resumo */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-[#121215] border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs uppercase font-bold tracking-wider">Agendamentos Hoje</span>
              <Calendar className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-white">--</p>
          </div>

          <div className="p-6 rounded-2xl bg-[#121215] border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs uppercase font-bold tracking-wider">Clientes Atendidos</span>
              <Users className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-white">--</p>
          </div>

          <div className="p-6 rounded-2xl bg-[#121215] border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs uppercase font-bold tracking-wider">Serviços Ativos</span>
              <Scissors className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-white">4</p>
          </div>
        </div>

        {/* Tabela ou listagem de agendamentos gerais */}
        <div className="p-6 rounded-2xl bg-[#121215] border border-zinc-800 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-amber-500">Próximos Cortes na Barbearia</h3>
          <p className="text-xs text-zinc-500">Aqui listará todos os agendamentos gerais de todos os clientes da barbearia.</p>
        </div>
      </main>

    </div>
  );
}