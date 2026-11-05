'use client';

import { useState } from "react";
import { useServices } from "@/hooks/useServices";
import { Scissors, X, Loader2 } from "lucide-react";

interface NewServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function NewServiceModal({ isOpen, onClose, onSuccess }: NewServiceModalProps) {
  // Puxa as funções e estados do hook unificado (usando actionLoading para o botão)
  const { createService, actionLoading, error, success } = useServices();

  const [newServiceName, setNewServiceName] = useState("");
  const [newServiceDescription, setNewServiceDescription] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("");
  const [newServiceDuration, setNewServiceDuration] = useState("");

  if (!isOpen) return null;

  const handleClose = () => {
    setNewServiceName("");
    setNewServiceDescription("");
    setNewServicePrice("");
    setNewServiceDuration("");
    onClose();
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = await createService({
      name: newServiceName,
      description: newServiceDescription,
      price: Number(newServicePrice),
      duration: Number(newServiceDuration),
    });

    if (result) {
      onSuccess();
      setTimeout(() => {
        handleClose();
      }, 1200);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#121215] border border-zinc-800 rounded-3xl p-6 w-full max-w-md space-y-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
        <button 
          type="button"
          onClick={handleClose}
          className="absolute top-6 right-6 text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
            <Scissors className="w-5 h-5 text-amber-500" /> Cadastrar Novo Serviço
          </h2>
          <p className="text-xs text-zinc-400 mt-1">Preencha os dados do serviço para disponibilizá-lo no agendamento.</p>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium">
            {error}
          </div>
        )}

        {success && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-medium">
            Serviço cadastrado com sucesso!
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Nome do Serviço</label>
            <input 
              type="text"
              required
              placeholder="Ex: Corte Degradê + barba"
              value={newServiceName}
              onChange={(e) => setNewServiceName(e.target.value)}
              className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Descrição</label>
            <input 
              type="text"
              required
              placeholder="Ex: Corte moderno com acabamento na navalha"
              value={newServiceDescription}
              onChange={(e) => setNewServiceDescription(e.target.value)}
              className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Preço (R$)</label>
              <input 
                type="number"
                step="0.01"
                required
                placeholder="35.00"
                value={newServicePrice}
                onChange={(e) => setNewServicePrice(e.target.value)}
                className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Duração (Minutos)</label>
              <input 
                type="number"
                required
                placeholder="30"
                value={newServiceDuration}
                onChange={(e) => setNewServiceDuration(e.target.value)}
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
              {actionLoading ? "A guardar..." : "Salvar Serviço"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}