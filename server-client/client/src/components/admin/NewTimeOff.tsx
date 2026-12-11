'use client';

import React, { useState, useEffect, useRef } from "react";
import { useTimeOff } from "@/hooks/useTimeOff";
import { Ban, X, Loader2 } from "lucide-react";

interface NewTimeOffProps {
  barberId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

// Modal for blocking a date and time range for a barber's schedule
export default function NewTimeOff({
  barberId,
  isOpen,
  onClose,
  onSuccess,
}: NewTimeOffProps) {
  const { createTimeOff, loading, error, success, resetState } = useTimeOff();

  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (closeTimeoutRef.current) {
          clearTimeout(closeTimeoutRef.current);
        }
        setValidationError(null);
        resetState();
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, resetState]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    setValidationError(null);
    resetState();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError(null);
    resetState();

    if (!date || !startTime || !endTime) {
      setValidationError("Preencha a data, o início e o término do bloqueio.");
      return;
    }

    if (endTime <= startTime) {
      setValidationError(
        "O horário de término deve ser posterior ao horário de início."
      );
      return;
    }

    // Build strict UTC ISO strings expected by the backend
    const startDateTime = `${date}T${startTime}:00.000Z`;
    const endDateTime = `${date}T${endTime}:00.000Z`;

    const result = await createTimeOff({
      barberId,
      startTime: startDateTime,
      endTime: endDateTime,
    });

    if (result) {
      onSuccess();
      closeTimeoutRef.current = setTimeout(() => {
        onClose();
        resetState();
        setDate("");
        setStartTime("");
        setEndTime("");
      }, 1200);
    }
  };

  const displayedError = validationError || error;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-time-off-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#121215] border border-zinc-800 rounded-3xl p-6 w-full max-w-md space-y-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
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
            id="new-time-off-title"
            className="text-xl font-serif font-bold text-white flex items-center gap-2"
          >
            <Ban className="w-5 h-5 text-amber-500" /> Bloquear Horário / Folga
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Impeça novos agendamentos definindo um intervalo de
            indisponibilidade.
          </p>
        </div>

        {displayedError && (
          <div
            role="alert"
            className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium"
          >
            {displayedError}
          </div>
        )}

        {success && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-medium">
            Bloqueio efetuado com sucesso na agenda!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="time-off-date"
              className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
            >
              Data do Bloqueio
            </label>
            <input
              id="time-off-date"
              type="date"
              required
              value={date}
              onChange={(e) => {
                setValidationError(null);
                setDate(e.target.value);
              }}
              className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="time-off-start"
                className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Início
              </label>
              <input
                id="time-off-start"
                type="time"
                required
                value={startTime}
                onChange={(e) => {
                  setValidationError(null);
                  setStartTime(e.target.value);
                }}
                className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="time-off-end"
                className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Término
              </label>
              <input
                id="time-off-end"
                type="time"
                required
                value={endTime}
                onChange={(e) => {
                  setValidationError(null);
                  setEndTime(e.target.value);
                }}
                className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold uppercase transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Bloqueando..." : "Confirmar Bloqueio"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}