'use client';

import { useEffect, useMemo } from "react";
import { useRequireClient } from "@/hooks/useAuth";
import { useAppointments } from "@/hooks/useAppointment";
import type { AppointmentStatus } from "@/services/appointmentService";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, History, Calendar, Scissors, Loader2 } from "lucide-react";
import logoImg from "@/assets/logo.png";

const STATUS_CONFIG: Record<
  AppointmentStatus,
  {
    label: string;
    badgeClass: string;
    dotBorderClass: string;
    dotFillClass: string;
  }
> = {
  PENDING: {
    label: "Em Espera (Pendente)",
    badgeClass: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    dotBorderClass: "border-amber-500",
    dotFillClass: "bg-amber-500",
  },
  CONFIRMED: {
    label: "Confirmado",
    badgeClass: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
    dotBorderClass: "border-blue-500",
    dotFillClass: "bg-blue-500",
  },
  FINISHED: {
    label: "Concluído",
    badgeClass: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    dotBorderClass: "border-emerald-500",
    dotFillClass: "bg-emerald-500",
  },
  CANCELED: {
    label: "Cancelado",
    badgeClass: "bg-red-500/10 text-red-400 border border-red-500/20",
    dotBorderClass: "border-red-500",
    dotFillClass: "bg-red-500",
  },
};

function formatDateTime(isoDate: string): {
  dateLabel: string;
  timeLabel: string;
} {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return { dateLabel: "--/--/----", timeLabel: "--:--" };
  }

  return {
    dateLabel: parsed.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    }),
    timeLabel: parsed.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    }),
  };
}

// Client appointment history view displaying past, pending, and canceled bookings
export default function HistoricoPage() {
  const { loading: authLoading } = useRequireClient();
  const { appointments, loading, fetchAppointments } = useAppointments();

  useEffect(() => {
    if (!authLoading) {
      fetchAppointments();
    }
  }, [authLoading, fetchAppointments]);

  const historyList = useMemo(() => {
    return [...appointments].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [appointments]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#070708] text-white flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          Carregando histórico...
        </p>
      </div>
    );
  }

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
              <History className="w-6 h-6 text-amber-500" /> Histórico de
              Atendimentos
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Consulte todos os seus agendamentos realizados e em espera.
            </p>
          </div>

          {historyList.length === 0 ? (
            <div className="text-center py-16 bg-[#121215] border border-zinc-800 rounded-3xl p-8">
              <Calendar className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
              <p className="text-sm font-bold text-white">
                Nenhum registro no histórico
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Os seus agendamentos aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="relative border-l border-zinc-800 ml-3 space-y-6 pl-6 py-2">
              {historyList.map((app) => {
                const { dateLabel, timeLabel } = formatDateTime(app.date);
                const statusInfo =
                  STATUS_CONFIG[app.status] ?? STATUS_CONFIG.PENDING;
                const servicesLabel =
                  app.services?.map((s) => s.name).join(" + ") || "Serviço";

                return (
                  <div key={app.id} className="relative group">
                    <div
                      className={`absolute -left-7.75 top-1 w-4 h-4 rounded-full border-2 bg-[#070708] flex items-center justify-center ${statusInfo.dotBorderClass}`}
                    >
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotFillClass}`}
                      />
                    </div>

                    <div className="p-5 rounded-2xl bg-[#121215] border border-zinc-800/80 space-y-3 shadow-lg">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white flex items-center gap-2">
                          <Scissors className="w-4 h-4 text-amber-500 shrink-0" />
                          {servicesLabel}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase shrink-0 ${statusInfo.badgeClass}`}
                        >
                          {statusInfo.label}
                        </span>
                      </div>

                      <div className="text-xs text-zinc-400 space-y-1">
                        <p>
                          Barbeiro:{" "}
                          <span className="text-zinc-200 font-semibold">
                            {app.barber?.name || "Profissional"}
                          </span>
                        </p>
                        <p className="text-amber-400/90 font-medium">
                          Data: {dateLabel} às {timeLabel}
                        </p>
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