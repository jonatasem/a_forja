'use client';

import React, { useState, useEffect } from "react";
import { useRequireBarber } from "@/hooks/useAuth";
import { useServices } from "@/hooks/useServices";
import Link from "next/link";
import Image from "next/image";
import {
  Scissors,
  ArrowLeft,
  Loader2,
  Plus,
  Pencil,
  Trash2,
  Clock,
  CheckCircle2,
} from "lucide-react";
import logoImg from "@/assets/logo.png";
import type { Service } from "@/types/service";

// Service catalog management page for creating, editing, and removing barbershop services
export default function AdminServicesPage() {
  const { loading: authLoading } = useRequireBarber();
  const {
    services,
    loading: servicesLoading,
    actionLoading,
    error: hookError,
    success,
    createService,
    updateService,
    removeService,
  } = useServices();

  const [editingService, setEditingService] = useState<Service | null>(null);

  // Create form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Edit form state
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDuration, setEditDuration] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    if (editingService) {
      setEditName(editingService.name || "");
      setEditDescription(editingService.description || "");
      setEditPrice(String(editingService.price ?? ""));
      setEditDuration(String(editingService.duration ?? ""));
      setEditError(null);
    }
  }, [editingService]);

  if (authLoading || servicesLoading) {
    return (
      <div className="min-h-screen bg-[#070708] text-white flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          Carregando serviços...
        </p>
      </div>
    );
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const parsedPrice = Number(price);
    const parsedDuration = Number(duration);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError("Informe um preço válido maior que zero.");
      return;
    }

    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      setFormError("Informe uma duração válida em minutos.");
      return;
    }

    const result = await createService({
      name: name.trim(),
      description: description.trim(),
      price: parsedPrice,
      duration: parsedDuration,
    });

    if (result) {
      setName("");
      setDescription("");
      setPrice("");
      setDuration("");
    }
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingService) return;

    const parsedPrice = Number(editPrice);
    const parsedDuration = Number(editDuration);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setEditError("Informe um preço válido maior que zero.");
      return;
    }

    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      setEditError("Informe uma duração válida em minutos.");
      return;
    }

    setEditLoading(true);
    setEditError(null);

    const updated = await updateService(editingService.id, {
      name: editName.trim(),
      description: editDescription.trim(),
      price: parsedPrice,
      duration: parsedDuration,
    });

    setEditLoading(false);

    if (updated) {
      setEditingService(null);
    } else {
      setEditError("Erro ao atualizar serviço.");
    }
  }

  async function handleDelete(id: string) {
    await removeService(id);
  }

  const displayedCreateError = formError || hookError;

  return (
    <div className="min-h-screen bg-[#070708] text-white font-sans selection:bg-amber-500 selection:text-black">
      <header className="bg-[#0c0c0e] border-b border-amber-500/20 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Image
            src={logoImg}
            alt="A Forja"
            width={120}
            height={45}
            className="h-10 w-auto object-contain"
          />
          <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-[10px] font-bold text-amber-400 uppercase tracking-wider">
            Painel de Gestão
          </span>
        </div>

        <Link
          href="/admin"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-amber-500/40 text-xs font-bold uppercase transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar ao Painel
        </Link>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        <div>
          <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
            <Scissors className="w-6 h-6 text-amber-500" /> Gestão de Serviços
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Cadastre novos serviços ou gerencie os itens existentes no catálogo.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-[#121215] border border-zinc-800 space-y-5">
          <h2 className="text-sm font-serif font-bold uppercase tracking-wider text-amber-500 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Cadastrar Novo Serviço
          </h2>

          {displayedCreateError && (
            <div
              role="alert"
              className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium"
            >
              {displayedCreateError}
            </div>
          )}

          {success && !editingService && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Serviço cadastrado com
              sucesso!
            </div>
          )}

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Nome do Serviço
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Corte Degradê + Barba"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Descrição
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Corte moderno com acabamento na navalha"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Preço (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="35.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Duração (Minutos)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="30"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={actionLoading}
                className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {actionLoading ? "Salvando..." : "Salvar Serviço"}
              </button>
            </div>
          </form>
        </div>

        {editingService && (
          <div className="p-6 rounded-3xl bg-[#121215] border border-amber-500/40 space-y-5 shadow-xl relative animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-serif font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <Pencil className="w-4 h-4" /> Editando Serviço:{" "}
                {editingService.name}
              </h2>
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="text-xs text-zinc-400 hover:text-white underline cursor-pointer"
              >
                Cancelar Edição
              </button>
            </div>

            {editError && (
              <div
                role="alert"
                className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium"
              >
                {editError}
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Nome do Serviço
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Descrição
                  </label>
                  <input
                    type="text"
                    required
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Preço (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Duração (Minutos)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold uppercase transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {editLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editLoading ? "Atualizando..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-sm font-serif font-bold uppercase tracking-wider text-zinc-300">
            Serviços Cadastrados ({services.length})
          </h2>

          {services.length === 0 ? (
            <div className="p-12 rounded-2xl bg-[#121215] border border-zinc-800 text-center space-y-3">
              <Scissors className="w-10 h-10 text-zinc-600 mx-auto" />
              <p className="text-xs text-zinc-400">
                Nenhum serviço cadastrado no catálogo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="p-6 rounded-2xl bg-[#121215] border border-zinc-800 hover:border-amber-500/30 transition-all space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-white">
                        {service.name}
                      </h3>
                      <span className="text-xs font-extrabold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-xl shrink-0">
                        R$ {Number(service.price).toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 line-clamp-2">
                      {service.description || "Sem descrição informada."}
                    </p>
                  </div>

                  <div className="border-t border-zinc-800/80 pt-4 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      <span>{service.duration} minutos</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingService(service);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                        title="Editar Serviço"
                        aria-label={`Editar ${service.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleDelete(service.id)}
                        className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 disabled:opacity-50 transition-colors cursor-pointer"
                        title="Excluir Serviço"
                        aria-label={`Excluir ${service.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}