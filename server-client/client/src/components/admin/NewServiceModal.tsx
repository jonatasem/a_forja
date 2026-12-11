'use client';

import React, { useState, useEffect, useRef } from "react";
import { useServices } from "@/hooks/useServices";
import { Scissors, X, Loader2 } from "lucide-react";

interface NewServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

// Modal for creating a new barbershop service with price and duration
export function NewServiceModal({
  isOpen,
  onClose,
  onSuccess,
}: NewServiceModalProps) {
  const { createService, actionLoading, error, success } = useServices();

  const [newServiceName, setNewServiceName] = useState("");
  const [newServiceDescription, setNewServiceDescription] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("");
  const [newServiceDuration, setNewServiceDuration] = useState("");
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
        setNewServiceName("");
        setNewServiceDescription("");
        setNewServicePrice("");
        setNewServiceDuration("");
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    setValidationError(null);
    setNewServiceName("");
    setNewServiceDescription("");
    setNewServicePrice("");
    setNewServiceDuration("");
    onClose();
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError(null);

    const parsedPrice = Number(newServicePrice);
    const parsedDuration = Number(newServiceDuration);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setValidationError("Informe um preço válido maior que zero.");
      return;
    }

    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      setValidationError("Informe uma duração válida em minutos.");
      return;
    }

    const result = await createService({
      name: newServiceName.trim(),
      description: newServiceDescription.trim(),
      price: parsedPrice,
      duration: parsedDuration,
    });

    if (result) {
      onSuccess();
      closeTimeoutRef.current = setTimeout(() => {
        handleClose();
      }, 1200);
    }
  };

  const displayedError = validationError || error;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-service-title"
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
            id="new-service-title"
            className="text-xl font-serif font-bold text-white flex items-center gap-2"
          >
            <Scissors className="w-5 h-5 text-amber-500" /> Cadastrar Novo
            Serviço
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Preencha os dados do serviço para disponibilizá-lo no agendamento.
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
            Serviço cadastrado com sucesso!
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="service-name"
              className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
            >
              Nome do Serviço
            </label>
            <input
              id="service-name"
              type="text"
              required
              placeholder="Ex: Corte Degradê + barba"
              value={newServiceName}
              onChange={(e) => {
                setValidationError(null);
                setNewServiceName(e.target.value);
              }}
              className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="service-description"
              className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
            >
              Descrição
            </label>
            <input
              id="service-description"
              type="text"
              required
              placeholder="Ex: Corte moderno com acabamento na navalha"
              value={newServiceDescription}
              onChange={(e) => {
                setValidationError(null);
                setNewServiceDescription(e.target.value);
              }}
              className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="service-price"
                className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Preço (R$)
              </label>
              <input
                id="service-price"
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="35.00"
                value={newServicePrice}
                onChange={(e) => {
                  setValidationError(null);
                  setNewServicePrice(e.target.value);
                }}
                className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="service-duration"
                className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Duração (Minutos)
              </label>
              <input
                id="service-duration"
                type="number"
                min="1"
                required
                placeholder="30"
                value={newServiceDuration}
                onChange={(e) => {
                  setValidationError(null);
                  setNewServiceDuration(e.target.value);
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
              disabled={actionLoading}
              className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {actionLoading ? "Salvando..." : "Salvar Serviço"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}