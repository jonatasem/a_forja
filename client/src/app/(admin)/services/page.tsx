'use client';

import { useState, useEffect } from "react";
import { useRequireAdmin } from "@/hooks/useAuth";
import { useServiceServices } from "@/hooks/useServiceService";
import { useCreateService } from "@/hooks/useCreateService";
import Link from "next/link";
import Image from "next/image";
import { 
  Scissors, ArrowLeft, Loader2, Plus, Pencil, Trash2, Clock, CheckCircle2 
} from "lucide-react";
import logoImg from "@/assets/logo.png";
import { ServiceItem } from "@/services/serviceService";

export default function AdminServicesPage() {
  const { loading: authLoading } = useRequireAdmin();
  const { services, loading: servicesLoading, refetch, updateService, removeService } = useServiceServices();
  const { createService, loading: creating, error: createError, success, resetState } = useCreateService();

  const [isMounted, setIsMounted] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);

  // Formulário de Criação
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");

  // Formulário de Edição
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDuration, setEditDuration] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (editingService) {
      setEditName(editingService.name || "");
      setEditDescription(editingService.description || "");
      setEditPrice(String(editingService.price || ""));
      setEditDuration(String(editingService.duration || ""));
      setEditError(null);
    }
  }, [editingService]);

  if (!isMounted || authLoading || servicesLoading) {
    return (
      <div className="min-h-screen bg-[#070708] text-white flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          A carregar serviços...
        </p>
      </div>
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    resetState();

    const result = await createService({
      name,
      description,
      price: Number(price),
      duration: Number(duration),
    });

    if (result) {
      setName("");
      setDescription("");
      setPrice("");
      setDuration("");
      refetch();
    }
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editingService) return;
    setEditLoading(true);

    const successUpdate = await updateService(editingService.id, {
      name: editName,
      description: editDescription,
      price: Number(editPrice),
      duration: Number(editDuration),
    });

    setEditLoading(false);

    if (successUpdate) {
      setEditingService(null);
    } else {
      setEditError("Erro ao atualizar serviço.");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Tem certeza que deseja excluir este serviço?")) return;
    await removeService(id);
  }

  return (
    <div className="min-h-screen bg-[#070708] text-white font-sans selection:bg-amber-500 selection:text-black">
      
      {/* HEADER */}
      <header className="bg-[#0c0c0e] border-b border-amber-500/20 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Image src={logoImg} alt="A Forja" width={120} height={45} className="h-10 w-auto object-contain" />
          <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-[10px] font-bold text-amber-400 uppercase tracking-wider">
            Painel Administrativo
          </span>
        </div>

        <Link
          href="/admin"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-amber-500/40 text-xs font-bold uppercase transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar ao Painel
        </Link>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        <div>
          <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
            <Scissors className="w-6 h-6 text-amber-500" /> Gestão de Serviços
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Cadastre novos serviços ou gerencie os itens existentes no catálogo.</p>
        </div>

        {/* SEÇÃO: CADASTRAR NOVO SERVIÇO */}
        <div className="p-6 rounded-3xl bg-[#121215] border border-zinc-800 space-y-5">
          <h2 className="text-sm font-serif font-bold uppercase tracking-wider text-amber-500 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Cadastrar Novo Serviço
          </h2>

          {createError && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium">
              {createError}
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Serviço cadastrado com sucesso!
            </div>
          )}

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Nome do Serviço</label>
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
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Descrição</label>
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
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Preço (R$)</label>
                <input 
                  type="number"
                  step="0.01"
                  required
                  placeholder="35.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Duração (Minutos)</label>
                <input 
                  type="number"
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
                disabled={creating}
                className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                {creating ? "A guardar..." : "Salvar Serviço"}
              </button>
            </div>
          </form>
        </div>

        {/* SEÇÃO: EDIÇÃO DE SERVIÇO SELECIONADO */}
        {editingService && (
          <div className="p-6 rounded-3xl bg-[#121215] border border-amber-500/40 space-y-5 shadow-xl relative animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-serif font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <Pencil className="w-4 h-4" /> Editando Serviço: {editingService.name}
              </h2>
              <button 
                onClick={() => setEditingService(null)}
                className="text-xs text-zinc-400 hover:text-white underline cursor-pointer"
              >
                Cancelar Edição
              </button>
            </div>

            {editError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium">
                {editError}
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Nome do Serviço</label>
                  <input 
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Descrição</label>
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
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Preço (R$)</label>
                  <input 
                    type="number"
                    step="0.01"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full bg-[#070708] border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">Duração (Minutos)</label>
                  <input 
                    type="number"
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
                  {editLoading ? "A atualizar..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* SEÇÃO: LISTAGEM DE SERVIÇOS */}
        <div className="space-y-4">
          <h2 className="text-sm font-serif font-bold uppercase tracking-wider text-zinc-300">
            Serviços Cadastrados ({services.length})
          </h2>

          {services.length === 0 ? (
            <div className="p-12 rounded-2xl bg-[#121215] border border-zinc-800 text-center space-y-3">
              <Scissors className="w-10 h-10 text-zinc-600 mx-auto" />
              <p className="text-xs text-zinc-400">Nenhum serviço registado no catálogo.</p>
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
                      <h3 className="text-sm font-bold text-white">{service.name}</h3>
                      <span className="text-xs font-extrabold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-xl">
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
                        onClick={() => {
                          setEditingService(service);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                        title="Editar Serviço"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(service.id)}
                        className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                        title="Excluir Serviço"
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