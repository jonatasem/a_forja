'use client';

import React, { useState, useEffect } from "react";
import { useWorkLoad } from "@/hooks/useWorkLoad";
import { X, Clock, Loader2 } from "lucide-react";

interface NewWorkLoadModalProps {
  isOpen: boolean;
  onClose: () => void;
  barberId: string;
  onSuccess: () => void;
}

const DAYS_OF_WEEK = [
  { label: "Domingo", value: 0 },
  { label: "Segunda-feira", value: 1 },
  { label: "Terça-feira", value: 2 },
  { label: "Quarta-feira", value: 3 },
  { label: "Quinta-feira", value: 4 },
  { label: "Sexta-feira", value: 5 },
  { label: "Sábado", value: 6 },
];

// Modal for registering a weekly work shift and optional break interval for a barber
export function NewWorkLoadModal({
  isOpen,
  onClose,
  barberId,
  onSuccess,
}: NewWorkLoadModalProps) {
  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("18:00");
  const [breakStart, setBreakStart] = useState("11:00");
  const [breakEnd, setBreakEnd] = useState("13:00");
  const [hasBreak, setHasBreak] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  const { createWorkLoad, loading, error, resetState } = useWorkLoad();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setValidationError(null);
        resetState();
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, resetState]);

  if (!isOpen) return null;

  function handleClose() {
    setValidationError(null);
    resetState();
    onClose();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidationError(null);

    if (endTime <= startTime) {
      setValidationError(
        "O fim do expediente deve ser posterior ao início do expediente."
      );
      return;
    }

    if (hasBreak) {
      if (breakEnd <= breakStart) {
        setValidationError(
          "O fim do intervalo deve ser posterior ao início do intervalo."
        );
        return;
      }

      if (breakStart < startTime || breakEnd > endTime) {
        setValidationError(
          "O intervalo deve estar dentro do horário de expediente."
        );
        return;
      }
    }

    const payload = {
      barberId,
      dayOfWeek,
      startTime,
      endTime,
      breakStart: hasBreak ? breakStart : null,
      breakEnd: hasBreak ? breakEnd : null,
    };

    const isSuccess = await createWorkLoad(payload);
    if (isSuccess) {
      onSuccess();
      handleClose();
    }
  }

  const displayedError = validationError || error;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-workload-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#121215] border border-zinc-800 rounded-3xl p-6 w-full max-w-md space-y-6 shadow-2xl relative">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Fechar modal"
          className="absolute top-6 right-6 text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <h2
            id="new-workload-title"
            className="text-xl font-serif font-bold text-white flex items-center gap-2"
          >
            <Clock className="w-5 h-5 text-amber-500" /> Cadastrar Horário de
            Trabalho
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Defina o expediente e intervalo para um dia da semana.
          </p>
        </div>

        {displayedError && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium text-center"
          >
            {displayedError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="workload-day"
              className="block text-xs font-semibold uppercase text-amber-500/90 tracking-wider mb-2"
            >
              Dia da Semana
            </label>
            <select
              id="workload-day"
              value={dayOfWeek}
              onChange={(e) => {
                setValidationError(null);
                setDayOfWeek(Number(e.target.value));
              }}
              className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              {DAYS_OF_WEEK.map((day) => (
                <option key={day.value} value={day.value}>
                  {day.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="workload-start"
                className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider mb-2"
              >
                Início do Expediente
              </label>
              <input
                id="workload-start"
                type="time"
                value={startTime}
                onChange={(e) => {
                  setValidationError(null);
                  setStartTime(e.target.value);
                }}
                required
                className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label
                htmlFor="workload-end"
                className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider mb-2"
              >
                Fim do Expediente
              </label>
              <input
                id="workload-end"
                type="time"
                value={endTime}
                onChange={(e) => {
                  setValidationError(null);
                  setEndTime(e.target.value);
                }}
                required
                className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hasBreak}
                onChange={(e) => {
                  setValidationError(null);
                  setHasBreak(e.target.checked);
                }}
                className="w-4 h-4 accent-amber-500 rounded bg-[#070708] border-zinc-800"
              />
              <span className="text-xs font-semibold text-zinc-300">
                Possui intervalo (ex: Almoço / Meio período)
              </span>
            </label>
          </div>

          {hasBreak && (
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <label
                  htmlFor="workload-break-start"
                  className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider mb-2"
                >
                  Início do Intervalo
                </label>
                <input
                  id="workload-break-start"
                  type="time"
                  value={breakStart}
                  onChange={(e) => {
                    setValidationError(null);
                    setBreakStart(e.target.value);
                  }}
                  required
                  className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label
                  htmlFor="workload-break-end"
                  className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider mb-2"
                >
                  Fim do Intervalo
                </label>
                <input
                  id="workload-break-end"
                  type="time"
                  value={breakEnd}
                  onChange={(e) => {
                    setValidationError(null);
                    setBreakEnd(e.target.value);
                  }}
                  required
                  className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          )}

          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Salvar Horário
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}