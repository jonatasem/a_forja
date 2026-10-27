'use client';

import { useState, useEffect } from "react";
import { useRequireAdmin } from "@/hooks/useAuth";
import { useClients } from "@/hooks/useClients";
import Link from "next/link";
import Image from "next/image";
import { 
  Users, User, ArrowLeft, Loader2, Search, Phone, Mail, Shield, Calendar 
} from "lucide-react";
import logoImg from "@/assets/logo.png";

export default function AdminClientsPage() {
  const { loading: authLoading } = useRequireAdmin();
  const { clients, loading: clientsLoading } = useClients();
  const [isMounted, setIsMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted || authLoading || clientsLoading) {
    return (
      <div className="min-h-screen bg-[#070708] text-white flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          A carregar clientes...
        </p>
      </div>
    );
  }

  // Filtrar clientes por nome, email ou telefone
  const filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (client.phone && client.phone.includes(searchTerm))
  );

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
      <main className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-amber-500" /> Clientes Cadastrados
            </h1>
            <p className="text-xs text-zinc-400 mt-1">Consulte todos os clientes registados na plataforma.</p>
          </div>

          {/* Barra de Pesquisa */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input 
              type="text"
              placeholder="Pesquisar por nome, email ou telemóvel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#121215] border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>
        </div>

        {/* LISTAGEM DE CLIENTES EM GRID */}
        {filteredClients.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#121215] border border-zinc-800 text-center space-y-3">
            <Users className="w-10 h-10 text-zinc-600 mx-auto" />
            <p className="text-xs text-zinc-400">Nenhum cliente encontrado.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClients.map((client) => (
              <div 
                key={client.id} 
                className="p-6 rounded-2xl bg-[#121215] border border-zinc-800 hover:border-amber-500/30 transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="flex items-start gap-4">
                  {/* Foto do Avatar com Fallback */}
                  <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-700 flex-shrink-0 flex items-center justify-center">
                    {client.avatar ? (
                      <Image 
                        src={client.avatar} 
                        alt={client.name} 
                        fill 
                        className="object-cover" 
                      />
                    ) : (
                      <User className="w-6 h-6 text-zinc-500" />
                    )}
                  </div>

                  <div className="space-y-1 overflow-hidden">
                    <h3 className="text-sm font-bold text-white truncate">{client.name}</h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <Shield className="w-3 h-3" /> {client.role || "CLIENT"}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 border-t border-zinc-800/80 pt-4 text-xs">
                  <div className="flex items-center gap-2 text-zinc-300">
                    <Mail className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                    <span className="truncate">{client.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-300">
                    <Phone className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                    <span>{client.phone || "Telemóvel não informado"}</span>
                  </div>
                </div>

                <div className="border-t border-zinc-800/80 pt-3 flex items-center justify-between text-[10px] text-zinc-500">
                  <span>Cadastrado em:</span>
                  <span className="font-medium text-zinc-400">
                    {client.createdAt ? new Date(client.createdAt).toLocaleDateString("pt-BR") : "N/D"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

    </div>
  );
}