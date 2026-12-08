'use client';

// src/components/features/auth/LoginAuth.tsx

import React, { useEffect, useState } from "react";
import { LoginButton } from "@/components/ui/LoginButton";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";

export function LoginAuth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [inviteCode, setInviteCode] = useState<string | null>(null);

  // Pega a função de login, o estado de carregando e o erro do Hook
  const { login, isLoading, error } = useAuth();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const urlCode = new URLSearchParams(window.location.search).get('joinCode')?.trim().toUpperCase();
    const storedCode = localStorage.getItem('pendingJoinCode')?.trim().toUpperCase();
    const resolved = urlCode || storedCode || null;
    if (urlCode) {
      localStorage.setItem('pendingJoinCode', urlCode);
    }
    if (resolved) {
      setInviteCode(resolved);
    }
  }, []);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // Impede a tela de recarregar
    login({ email, password });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full max-w-sm lg:max-w-none lg:space-y-[18px]">
      {inviteCode && (
        <div role="status" className="p-3 text-xs font-medium text-on-surface bg-primary-container/60 rounded-xl border border-outline-strong">
          Convite para a sala <strong className="text-accent">{inviteCode}</strong>. Faça login ou cadastre-se para entrar automaticamente.
        </div>
      )}

      {/* Exibe a mensagem de erro vermelha se a autenticação falhar */}
      {error && (
        <div role="alert" className="p-3 text-xs font-semibold text-on-danger-container bg-danger-container rounded-xl border border-danger/40">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium lg:font-semibold text-on-surface mb-1 lg:mb-1.5">E-mail</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="seu@email.com"
          disabled={isLoading}
          className="w-full min-h-11 lg:h-12 lg:min-h-12 p-3 lg:px-3.5 lg:py-0 border border-outline-strong bg-surface-high lg:bg-bg rounded-xl focus:outline-none focus:ring-2 focus:ring-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent text-on-surface lg:text-[15px] placeholder:text-on-surface-variant disabled:opacity-60"
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-3 mb-1 lg:mb-1.5">
          <label htmlFor="password" className="block text-sm font-medium lg:font-semibold text-on-surface">Senha</label>
          <Link href="/forgot-password" className="text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded">
            Esqueci minha senha
          </Link>
        </div>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            disabled={isLoading}
            className="w-full min-h-11 lg:h-12 lg:min-h-12 p-3 pr-24 lg:px-3.5 lg:pr-24 lg:py-0 border border-outline-strong bg-surface-high lg:bg-bg rounded-xl focus:outline-none focus:ring-2 focus:ring-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent text-on-surface lg:text-[15px] placeholder:text-on-surface-variant disabled:opacity-60"
          />
          {/* Mostrar senha: caixa de marcar (não botão) que só troca o type do campo */}
          <label className="absolute inset-y-0 right-0 min-w-11 px-4 flex items-center text-sm font-semibold text-accent hover:underline rounded-r-xl cursor-pointer select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-accent">
            <input
              type="checkbox"
              className="sr-only"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              aria-label="Mostrar senha"
              aria-controls="password"
            />
            Mostrar
          </label>
        </div>
      </div>

      <LoginButton
        text={isLoading ? "Entrando..." : "Entrar"}
        type="submit"
        disabled={isLoading}
        className="lg:h-12 lg:min-h-12 lg:py-0 lg:px-6 lg:rounded-full lg:text-[15px]"
      />

      <div className="text-center pt-2">
        <p className="text-sm text-on-surface-variant">
          Não tem uma conta?{" "}
          <Link href="/register" className="font-semibold lg:font-bold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded">
            Cadastre-se
          </Link>
        </p>
      </div>
    </form>
  );
}
