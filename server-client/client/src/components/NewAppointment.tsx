'use client';

import React, { useState, useMemo, useEffect } from "react";
import { useBarber } from "../hooks/useBarber";
import { useServices } from "../hooks/useServices";
import { useWorkLoad } from "@/hooks/useWorkLoad";
import { useAppointments } from "../hooks/useAppointment";
import type { ServiceItem, UserSummary } from "../services/appointmentService";

interface NewAppointmentProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  barberId?: string;
}

interface DayOption {
  isoDate: string;
  dayNum: string;
  weekDayLabel: string;
  monthLabel: string;
}

function generateNextDays(daysCount = 21): DayOption[] {
  const days: DayOption[] = [];
  const today = new Date();
  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const months = [
    "jan",
    "fev",
    "mar",
    "abr",
    "mai",
    "jun",
    "jul",
    "ago",
    "set",
    "out",
    "nov",
    "dez",
  ];

  for (let i = 0; i < daysCount; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const dayNum = String(d.getDate()).padStart(2, "0");

    days.push({
      isoDate: `${year}-${month}-${dayNum}`,
      dayNum,
      weekDayLabel: weekDays[d.getDay()],
      monthLabel: months[d.getMonth()],
    });
  }
  return days;
}

// Modal allowing clients to pick services, date, and available time slots to book an appointment
export function NewAppointment({
  isOpen,
  onClose,
  onSuccess,
  barberId,
}: NewAppointmentProps) {
  const { barbers = [] } = useBarber();
  const barbersList = barbers as unknown as UserSummary[];

  const activeBarberId = barberId || barbersList[0]?.id || "";
  const selectedBarber = barbersList.find((b) => b.id === activeBarberId);
  const barberName = selectedBarber?.name || "O barbeiro";

  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedTime, setSelectedTime] = useState("");

  const nextDays = useMemo(() => generateNextDays(30), []);
  const { services = [] } = useServices();
  const servicesList = services as ServiceItem[];

  const {
    date,
    hours = [],
    loading: loadingHours,
    handleSearch,
  } = useWorkLoad(activeBarberId, selectedServiceIds);

  const { createAppointment, loading, error, success, resetState } =
    useAppointments();

  useEffect(() => {
    if (date && selectedServiceIds.length > 0 && activeBarberId) {
      handleSearch(date);
    }
  }, [selectedServiceIds, date, activeBarberId, handleSearch]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        resetState();
        setSelectedServiceIds([]);
        setSelectedTime("");
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, resetState]);

  if (!isOpen) return null;

  function handleClose() {
    resetState();
    setSelectedServiceIds([]);
    setSelectedTime("");
    onClose();
  }

  function toggleService(id: string) {
    setSelectedTime("");
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const selectedServicesList = servicesList.filter((s) =>
    selectedServiceIds.includes(s.id)
  );

  const totalDuration = selectedServicesList.reduce(
    (acc, s) => acc + Number(s.duration || 0),
    0
  );

  const totalPrice = selectedServicesList.reduce(
    (acc, s) => acc + Number(s.price || 0),
    0
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !activeBarberId ||
      selectedServiceIds.length === 0 ||
      !date ||
      !selectedTime
    ) {
      return;
    }

    const fullDateTime = `${date}T${selectedTime}:00`;

    const isSuccess = await createAppointment({
      barberId: activeBarberId,
      serviceIds: selectedServiceIds,
      date: fullDateTime,
    });

    setSelectedTime("");
    await handleSearch(date);

    if (isSuccess && onSuccess) {
      onSuccess();
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-appointment-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
    >
      <div className="w-full max-w-lg rounded-3xl bg-[#121215] border border-amber-500/20 shadow-2xl text-white flex flex-col max-h-[85vh] overflow-hidden">
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-6 py-5">
          <h2
            id="new-appointment-title"
            className="text-xl font-serif font-bold tracking-wide text-zinc-100"
          >
            Novo Agendamento
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar modal"
            className="flex items-center justify-center w-8 h-8 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-amber-500/40 transition-all cursor-pointer"
          >
            ✕
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center space-y-5 my-auto flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-2xl flex items-center justify-center text-2xl font-bold shadow-lg shadow-emerald-950/20">
              ✓
            </div>
            <div className="space-y-2 max-w-xs">
              <h3 className="text-lg font-serif font-bold text-white tracking-wide">
                {barberName} foi notificado!
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Aguarde a confirmação via WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="mt-2 px-8 py-3 rounded-xl bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-950/40 cursor-pointer"
            >
              Concluir
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex-1 overflow-y-auto px-6 py-6 space-y-6"
          >
            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium text-center"
              >
                {error}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-semibold uppercase text-amber-500/90 tracking-wider">
                  1. Selecione os Serviços
                </label>
                {selectedServiceIds.length > 0 && (
                  <span className="text-[11px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-full font-medium">
                    {selectedServiceIds.length} selecionado(s)
                  </span>
                )}
              </div>

              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {servicesList.map((s) => {
                  const isChecked = selectedServiceIds.includes(s.id);
                  return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => toggleService(s.id)}
                      aria-pressed={isChecked}
                      className={`w-full text-left flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isChecked
                          ? "bg-amber-500/10 border-amber-500/60 text-white shadow-lg shadow-amber-950/20"
                          : "bg-[#09090b] border-zinc-800 text-zinc-300 hover:border-zinc-700"
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-zinc-100">
                          {s.name}
                        </p>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          {s.duration} min
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-amber-400">
                          R$ {Number(s.price).toFixed(2)}
                        </span>
                        <div
                          className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${
                            isChecked
                              ? "bg-amber-500 border-amber-400 text-zinc-950 font-bold text-xs"
                              : "border-zinc-700 bg-zinc-800"
                          }`}
                        >
                          {isChecked && "✓"}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-amber-500/90 tracking-wider mb-3">
                2. Escolha a Data
              </label>
              {selectedServiceIds.length === 0 ? (
                <p className="text-xs text-zinc-500 italic bg-[#09090b] border border-zinc-800 p-3.5 rounded-xl text-center">
                  Selecione ao menos um serviço para visualizar os dias
                  disponíveis.
                </p>
              ) : (
                <div className="flex gap-2.5 overflow-x-auto pb-2">
                  {nextDays.map((item) => {
                    const isSelected = date === item.isoDate;
                    return (
                      <button
                        type="button"
                        key={item.isoDate}
                        onClick={() => {
                          setSelectedTime("");
                          handleSearch(item.isoDate);
                        }}
                        className={`flex flex-col items-center justify-center min-w-16 py-3 px-2 rounded-xl border text-xs transition-all cursor-pointer ${
                          isSelected
                            ? "bg-amber-500 border-amber-400 text-zinc-950 font-bold shadow-lg shadow-amber-500/20"
                            : "bg-[#09090b] border-zinc-800 text-zinc-300 hover:border-amber-500/40"
                        }`}
                      >
                        <span
                          className={`text-[10px] uppercase ${
                            isSelected
                              ? "text-zinc-950 font-semibold"
                              : "text-zinc-400"
                          }`}
                        >
                          {item.weekDayLabel}
                        </span>
                        <span className="text-base font-extrabold my-0.5">
                          {item.dayNum}
                        </span>
                        <span
                          className={`text-[9px] uppercase ${
                            isSelected
                              ? "text-zinc-900 font-semibold"
                              : "text-zinc-500"
                          }`}
                        >
                          {item.monthLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {date && selectedServiceIds.length > 0 && (
              <div>
                <label className="block text-xs font-semibold uppercase text-amber-500/90 tracking-wider mb-3">
                  3. Selecione o Horário
                </label>
                {loadingHours ? (
                  <div className="flex items-center justify-center py-6">
                    <p className="text-xs text-amber-400 animate-pulse font-medium">
                      Buscando horários disponíveis...
                    </p>
                  </div>
                ) : hours.length === 0 ? (
                  <p className="text-xs text-zinc-400 bg-[#09090b] border border-zinc-800 p-3.5 rounded-xl text-center">
                    Nenhum horário disponível para este dia.
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-2.5 max-h-40 overflow-y-auto pr-1">
                    {hours.map((hour: string) => {
                      const isSelected = selectedTime === hour;
                      return (
                        <button
                          type="button"
                          key={hour}
                          onClick={() => setSelectedTime(hour)}
                          className={`py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-amber-500 border-amber-400 text-zinc-950 shadow-md shadow-amber-500/20"
                              : "bg-[#09090b] border-zinc-800 text-amber-400 hover:border-amber-500/40"
                          }`}
                        >
                          {hour}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="border-t border-zinc-800/80 pt-5 mt-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-[11px] text-zinc-400 uppercase tracking-wider">
                    Duração total
                  </p>
                  <p className="text-sm font-bold text-white">
                    {totalDuration} min
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-zinc-400 uppercase tracking-wider">
                    Total
                  </p>
                  <p className="text-sm font-bold text-amber-400">
                    R$ {totalPrice.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={
                    loading || !selectedTime || selectedServiceIds.length === 0
                  }
                  className="px-6 py-3 rounded-xl bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-950/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  {loading ? "Agendando..." : "Confirmar"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}