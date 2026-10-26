'use client';

import { useState, useEffect } from "react";
import { useRequireClient } from "@/hooks/useAuth";
import { useAppointments } from "@/hooks/useAppointment";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, History, Calendar, Scissors, Loader2 } from "lucide-react";
import logoImg from "@/assets/logo.png";

export default function HistoricoPage() {
  const { loading: authLoading } = useRequireClient();
  const { appointments, loading, fetchAppointments } = useAppointments();

  const [isMounted, setIsMounted] = useState(false);

  // Garante a montagem correta para evitar erros de hidratação no SSR do Next.js
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!authLoading && isMounted) {
      fetchAppointments();
    }
  }, [authLoading, isMounted, fetchAppointments]);

  if (!isMounted || authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#070708] text-white flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          A carregar histórico...
        </p>
      </div>
    );
  }

  // EXIBE TUDO: Remove qualquer trava de data para listar todos os agendamentos retornados pelo backend
  const historyList = appointments;

  return (
    <div className="min-h-screen bg-[#070708] text-white font-sans selection:bg-amber-500 selection:text-black">
      
      {/* HEADER */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0c0c0e]/90 backdrop-blur-md border-b border-amber-500/20">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-20">
          <Link href="/client" className="flex items-center gap-3 group">
            <Image 
              src={logoImg} 
              alt="Corvelloni A Forja" 
              width={140}
              height={50}
              className="h-12 w-auto object-contain transition-transform group-hover:scale-105" 
            />
          </Link>

          <Link 
            href="/client"
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-amber-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar ao Início
          </Link>
        </div>
      </header>

      {/* CONTEÚDO */}
      <main className="max-w-3xl mx-auto px-6 pt-32 pb-20">
        <div className="space-y-6">
          <div className="border-b border-zinc-800 pb-4">
            <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2.5">
              <History className="w-6 h-6 text-amber-500" /> Histórico de Atendimentos
            </h1>
            <p className="text-xs text-zinc-400 mt-1">Consulte todos os seus agendamentos realizados e em espera.</p>
          </div>

          {historyList.length === 0 ? (
            <div className="text-center py-16 bg-[#121215] border border-zinc-800 rounded-3xl p-8">
              <Calendar className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
              <p className="text-sm font-bold text-white">Nenhum registo no histórico</p>
              <p className="text-xs text-zinc-500 mt-1">Os seus agendamentos aparecerão aqui.</p>
            </div>
          ) : (
            <div className="relative border-l border-zinc-800 ml-3 space-y-6 pl-6 py-2">
              {historyList.map((app) => {
                const appDate = new Date(app.date);
                const formattedDate = appDate.toLocaleDateString("pt-BR", { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
                const formattedTime = appDate.toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
                
                const isCanceled = app.status === "CANCELED";
                const isPending = app.status === "PENDING";

                return (
                  <div key={app.id} className="relative group">
                    {/* Marcador da linha do tempo */}
                    <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 bg-[#070708] flex items-center justify-center ${
                      isCanceled ? "border-red-500 text-red-500" : isPending ? "border-amber-500 text-amber-500" : "border-emerald-500 text-emerald-500"
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${isCanceled ? "bg-red-500" : isPending ? "bg-amber-500" : "bg-emerald-500"}`} />
                    </div>

                    <div className="p-5 rounded-2xl bg-[#121215] border border-zinc-800/80 space-y-3 shadow-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white flex items-center gap-2">
                          <Scissors className="w-4 h-4 text-amber-500" />
                          {app.services.map(s => s.name).join(" + ")}
                        </span>
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                          isCanceled 
                            ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                            : isPending 
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" 
                            : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        }`}>
                          {isPending ? "Em Espera (Pendente)" : app.status}
                        </span>
                      </div>

                      <div className="text-xs text-zinc-400 space-y-1">
                        <p>Barbeiro: <span className="text-zinc-200 font-semibold">{app.barber?.name}</span></p>
                        <p className="text-amber-400/90 font-medium">Data: {formattedDate} às {formattedTime}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

    </div>
  );
}