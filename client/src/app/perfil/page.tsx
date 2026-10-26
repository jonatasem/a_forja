'use client';

import { useRequireClient } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { ProfileSkeleton } from "@/components/ProfileSkeleton";
import Image from "next/image";
import Link from "next/link";
import { 
  User, 
  Mail, 
  Phone, 
  Shield, 
  Camera, 
  ArrowLeft, 
  LogOut, 
  Loader2 
} from "lucide-react";
import logoImg from "@/assets/logo.png";

export default function ProfilePage() {
  const { loading: authLoading, signOut } = useRequireClient();
  const { profile, loading, uploadingAvatar, error, success, handleAvatarUpdate } = useProfile();

  if (authLoading || loading || !profile) {
    return <ProfileSkeleton />;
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

      {/* CONTEÚDO PRINCIPAL */}
      <main className="max-w-3xl mx-auto px-6 pt-32 pb-20">
        <div className="rounded-3xl bg-[#121215] border border-zinc-800/80 p-8 shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

          <h1 className="text-2xl font-serif font-bold text-white mb-6 border-b border-zinc-800 pb-4">
            Meu Perfil
          </h1>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
              {success}
            </div>
          )}

          <div className="flex flex-col md:flex-row items-center gap-8">
            
            {/* AVATAR COM UPLOAD */}
            <div className="relative group">
              <div className="w-32 h-32 rounded-2xl overflow-hidden border-2 border-amber-500/40 bg-zinc-900 shadow-xl relative">
                {profile.avatar ? (
                  <img 
                    src={profile.avatar} 
                    alt={profile.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-zinc-800 text-zinc-500">
                    <User className="w-12 h-12" />
                  </div>
                )}

                {uploadingAvatar && (
                  <div className="absolute inset-0 bg-black/70 flex items-center justify-center backdrop-blur-xs">
                    <Loader2 className="w-6 h-6 text-amber-400 animate-spin" />
                  </div>
                )}
              </div>

              <label 
                htmlFor="avatar-input" 
                className="absolute -bottom-2 -right-2 p-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white shadow-lg cursor-pointer transition-transform hover:scale-110 active:scale-95"
                title="Alterar foto de perfil"
              >
                <Camera className="w-4 h-4" />
                <input 
                  id="avatar-input" 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleAvatarUpdate(file);
                  }} 
                  className="hidden" 
                />
              </label>
            </div>

            {/* DADOS DO USUÁRIO */}
            <div className="flex-1 space-y-4 w-full">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Nome Completo</p>
                <p className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
                  <User className="w-4 h-4 text-amber-500" /> {profile.name}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">E-mail</p>
                <p className="text-sm text-zinc-300 flex items-center gap-2 mt-0.5">
                  <Mail className="w-4 h-4 text-amber-500" /> {profile.email}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Telemóvel / WhatsApp</p>
                <p className="text-sm text-zinc-300 flex items-center gap-2 mt-0.5">
                  <Phone className="w-4 h-4 text-amber-500" /> {profile.phone || "Não informado"}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Nível de Acesso</p>
                <p className="text-xs font-semibold text-amber-400 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 mt-1">
                  <Shield className="w-3.5 h-3.5" /> {profile.role}
                </p>
              </div>
            </div>

          </div>

          <div className="border-t border-zinc-800/80 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
            <span className="text-[11px] text-zinc-500">
              Membro desde: {new Date(profile.createdAt).toLocaleDateString("pt-BR")}
            </span>

            <button
              onClick={signOut}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-red-400 hover:bg-red-500/10 hover:border-red-500/30 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Terminar Sessão
            </button>
          </div>

        </div>
      </main>

    </div>
  );
}