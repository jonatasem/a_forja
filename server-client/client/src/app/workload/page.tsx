'use client';

import { useEffect, useState } from "react";
import { useRequireBarber } from "@/hooks/useAuth";
import { useWorkLoad } from "@/hooks/useWorkLoad";
import Link from "next/link";
import Image from "next/image";
import { Loader2, ArrowLeft, Clock, Plus, Trash2 } from "lucide-react";
import logoImg from "@/assets/logo.png";
import { NewWorkLoadModal } from "@/components/admin/NewWorkLoadModal";

const DAYS_MAP = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

// Weekly work shift management screen for listing, creating, and removing barber hours
export default function WorkLoadPage() {
  const { user, loading: authLoading } = useRequireBarber();
  const {
    workLoads,
    loading,
    actionLoading,
    error,
    fetchWorkLoads,
    deleteWorkLoad,
  } = useWorkLoad(user?.id);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && user?.id) {
      fetchWorkLoads();
    }
  }, [authLoading, user?.id, fetchWorkLoads]);

  const handleDelete = async (id: string) => {
    await deleteWorkLoad(id);
  };

  if (authLoading || (loading && workLoads.length === 0)) {
    return (
      <div className="min-h-screen bg-[#070708] text-white flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          Carregando horários de expediente...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070708] text-white font-sans selection:bg-amber-500 selection:text-black">
      <header className="bg-[#0c0c0e] border-b border-amber-500/20 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin"
            className="text-zinc-400 hover:text-white transition-colors"
            aria-label="Voltar ao painel"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <Image
            src={logoImg}
            alt="A Forja"
            width={120}
            height={45}
            className="h-10 w-auto object-contain"
          />
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 text-black hover:bg-amber-400 text-xs font-bold uppercase transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Novo Horário
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
            <Clock className="w-6 h-6 text-amber-500" /> Expediente da Semana
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Gerencie os dias e horários em que a agenda fica aberta para
            agendamentos.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium"
          >
            {error}
          </div>
        )}

        <div className="bg-[#121215] border border-zinc-800 rounded-3xl p-6 space-y-4">
          {workLoads.length === 0 ? (
            <p className="text-xs text-zinc-500 py-10 text-center">
              Nenhum horário de expediente cadastrado ainda.
            </p>
          ) : (
            <div className="space-y-3">
              {workLoads.map((item) => {
                const dayLabel =
                  DAYS_MAP[item.dayOfWeek] ?? `Dia ${item.dayOfWeek}`;

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#070708] border border-zinc-800/80 hover:border-amber-500/30 transition-all"
                  >
                    <div className="space-y-1">
                      <span className="text-sm font-bold text-white">
                        {dayLabel}
                      </span>
                      <p className="text-xs text-amber-400 font-medium">
                        Expediente: {item.startTime} às {item.endTime}
                        {item.breakStart && item.breakEnd && (
                          <span className="text-zinc-400 ml-2">
                            (Intervalo: {item.breakStart} - {item.breakEnd})
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-bold uppercase">
                        Ativo
                      </span>
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleDelete(item.id)}
                        className="p-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 disabled:opacity-50 transition-colors cursor-pointer"
                        title="Excluir horário"
                        aria-label={`Excluir horário de ${dayLabel}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {isModalOpen && user?.id && (
        <NewWorkLoadModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          barberId={user.id}
          onSuccess={() => {
            fetchWorkLoads();
            setIsModalOpen(false);
          }}
        />
      )}
    </div>
  );
}