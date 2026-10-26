'use client';

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/utils/getErrorMessage";
import Image from "next/image";
import Link from "next/link";

export default function LoginPage() {
  const { checkNumberPhone, signIn } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState<1 | 2>(1);
  const [numberPhone, setNumberPhone] = useState("");
  const [password, setPassword] = useState("");
  const [collaboratorName, setCollaboratorName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCheckNumberPhone = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!numberPhone.trim()) return;

    setError("");
    setIsSubmitting(true);

    try {
      const data = await checkNumberPhone(numberPhone.trim());
      setCollaboratorName(data.name);
      setStep(2);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Erro ao verificar telefone."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogin = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!password.trim()) return;

    setError("");
    setIsSubmitting(true);

    try {
      const loggedUser = await signIn(numberPhone.trim(), password);
      
      // Normaliza para maiúsculas para garantir que "admin", "Admin", "barber" funcionem
      const userRole = loggedUser?.role?.toUpperCase();

      if (userRole === "BARBER" || userRole === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/client");
      }
      
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Senha incorreta."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackToStep1 = () => {
    setStep(1);
    setPassword("");
    setCollaboratorName("");
    setError("");
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#09090b] p-4 sm:p-6 overflow-hidden">
      <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-amber-600/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-amber-700/10 blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-4xl rounded-3xl bg-[#121215] border border-amber-500/20 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 backdrop-blur-md">
        
        <div className="hidden md:flex flex-col justify-between p-10 bg-gradient-to-br from-[#18181c] to-[#0d0d0f] border-r border-amber-500/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-amber-500/5 blur-2xl pointer-events-none" />
          
          <div className="relative z-10 my-auto text-center flex flex-col items-center">
            <Image src="/logo.png" width={180} height={60} className="w-auto h-auto object-contain drop-shadow-[0_4px_25px_rgba(217,119,6,0.3)] mb-6 transition-transform hover:scale-105" alt="Logo" />
            <p className="text-zinc-400 text-sm max-w-xs leading-relaxed font-light">
              Agende seus horários e gerencie seus atendimentos com facilidade e precisão.
            </p>
          </div>

          <div className="relative z-10 text-center border-t border-zinc-800/80 pt-6">
            <p className="text-[11px] text-zinc-500 uppercase tracking-widest font-semibold">
              Identidade Masculina • A Forja
            </p>
          </div>
        </div>

        <div className="w-full max-w-[400px] mx-auto p-5 sm:p-10 flex flex-col justify-center">
          <div className="md:hidden mb-6 flex flex-col items-center text-center">
            <Image src="/logo.png" width={140} height={50} className="w-auto h-auto object-contain drop-shadow-[0_4px_20px_rgba(217,119,6,0.2)]" alt="Logo" />
          </div>

          <div className="mb-6">
            <h1 className="text-xl font-bold text-white tracking-wide">
              {step === 1 ? "Acessar Conta" : `Olá, ${collaboratorName || "Profissional"}`}
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              {step === 1 
                ? "Informe seu telefone para continuar" 
                : "Digite sua senha de acesso ao sistema"}
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-red-500/10 border border-red-500/20 p-3.5 text-xs text-red-400 text-center font-medium">
              {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleCheckNumberPhone} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-amber-500/90 mb-1.5">
                  Número do Telefone
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  autoFocus
                  placeholder="(00) 00000-0000"
                  value={numberPhone}
                  onChange={(e) => setNumberPhone(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full rounded-xl bg-[#09090b] border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all shadow-inner disabled:opacity-50"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !numberPhone.trim()}
                className="w-full mt-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-amber-950/40 hover:from-amber-500 hover:to-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                {isSubmitting ? "Verificando..." : "Avançar"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-[#09090b] border border-zinc-800 px-4 py-2.5">
                <span className="text-xs text-zinc-400 truncate max-w-[180px]">
                  {numberPhone}
                </span>
                <button
                  type="button"
                  onClick={handleBackToStep1}
                  className="text-[11px] text-amber-400/80 hover:text-amber-300 transition-colors font-semibold cursor-pointer"
                >
                  Trocar número
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-amber-500/90 mb-1.5">
                  Senha de Acesso
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full rounded-xl bg-[#09090b] border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all shadow-inner disabled:opacity-50"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !password.trim()}
                className="w-full mt-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-amber-950/40 hover:from-amber-500 hover:to-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                {isSubmitting ? "Entrando..." : "Entrar no Sistema"}
              </button>
            </form>
          )}

          {/* Link para a tela de Registro */}
          <div className="mt-6 text-center">
            <p className="text-xs text-zinc-400">
              Ainda não tem uma conta?{" "}
              <Link href="/register" className="text-amber-400 font-semibold hover:underline">
                Criar conta
              </Link>
            </p>
          </div>

          <div className="mt-8 text-center md:hidden">
            <p className="text-[10px] text-zinc-600 uppercase tracking-widest">
              Corvelloni • A Forja ©
            </p>
          </div>

        </div>

      </div>
    </main>
  );
}