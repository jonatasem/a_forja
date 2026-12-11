'use client';

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCreateUser } from "@/hooks/useUser";
import Image from "next/image";
import Link from "next/link";
import logoImg from "@/assets/logo.png";

// Registration page allowing new clients to create an account
export default function RegisterPage() {
  const router = useRouter();
  const { handleCreateUser, loading, error: hookError } = useCreateUser();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [successMessage, setSuccessMessage] = useState("");
  const [localError, setLocalError] = useState("");

  const redirectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError("");
    setSuccessMessage("");

    if (password.length < 6) {
      setLocalError("A senha deve ter no mínimo 6 caracteres.");
      return;
    }

    const response = await handleCreateUser({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      password,
    });

    if (response) {
      setSuccessMessage(
        "Conta criada com sucesso! Redirecionando para o login..."
      );
      redirectTimeoutRef.current = setTimeout(() => {
        router.push("/login");
      }, 2000);
    }
  };

  const displayError = localError || hookError;

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#09090b] p-4 sm:p-6 overflow-hidden">
      <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-amber-600/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-amber-700/10 blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-4xl rounded-3xl bg-[#121215] border border-amber-500/25 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 backdrop-blur-md">
        <div className="hidden md:flex flex-col justify-between p-10 bg-linear-to-br from-[#18181c] to-[#0d0d0f] border-r border-amber-500/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-amber-500/5 blur-2xl pointer-events-none" />

          <div className="relative z-10 my-auto text-center flex flex-col items-center">
            <Image
              src={logoImg}
              width={180}
              height={60}
              className="w-auto h-auto object-contain drop-shadow-[0_4px_25px_rgba(217,119,6,0.3)] mb-6 transition-transform hover:scale-105"
              alt="Logo A Forja"
            />
            <p className="text-zinc-400 text-sm max-w-xs leading-relaxed font-light">
              Crie a sua conta agora para agendar cortes e barbas com rapidez e
              precisão na Corvelloni • A Forja.
            </p>
          </div>

          <div className="relative z-10 text-center border-t border-zinc-800/80 pt-6">
            <p className="text-[11px] text-zinc-500 uppercase tracking-widest font-semibold">
              Identidade Masculina • A Forja
            </p>
          </div>
        </div>

        <div className="w-full max-w-105 mx-auto p-5 sm:p-10 flex flex-col justify-center">
          <div className="md:hidden mb-6 flex flex-col items-center text-center">
            <Image
              src={logoImg}
              width={140}
              height={50}
              className="w-auto h-auto object-contain drop-shadow-[0_4px_20px_rgba(217,119,6,0.2)]"
              alt="Logo A Forja"
            />
          </div>

          <div className="mb-6">
            <h1 className="text-xl font-bold text-white tracking-wide">
              Criar Conta
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Preencha os seus dados para se cadastrar no sistema
            </p>
          </div>

          {displayError && (
            <div className="mb-5 rounded-xl bg-red-500/10 border border-red-500/20 p-3.5 text-xs text-red-400 text-center font-medium">
              {displayError}
            </div>
          )}

          {successMessage && (
            <div className="mb-5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3.5 text-xs text-emerald-400 text-center font-medium">
              {successMessage}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-amber-500/90 mb-1.5">
                Nome Completo
              </label>
              <input
                type="text"
                required
                placeholder="Insira o seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                className="w-full rounded-xl bg-[#09090b] border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all shadow-inner disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-amber-500/90 mb-1.5">
                Número do Telefone
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                placeholder="55 18 00000 0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={loading}
                className="w-full rounded-xl bg-[#09090b] border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all shadow-inner disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-amber-500/90 mb-1.5">
                E-mail
              </label>
              <input
                type="email"
                required
                placeholder="exemplo@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full rounded-xl bg-[#09090b] border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all shadow-inner disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-amber-500/90 mb-1.5">
                Senha (mínimo 6 caracteres)
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full rounded-xl bg-[#09090b] border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all shadow-inner disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 rounded-xl bg-linear-to-r from-amber-600 to-amber-700 px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-amber-950/40 hover:from-amber-500 hover:to-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {loading ? "A criar conta..." : "Registar Conta"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-zinc-400">
              Já tem uma conta?{" "}
              <Link
                href="/login"
                className="text-amber-400 font-semibold hover:underline"
              >
                Faça login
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