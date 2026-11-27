'use client';

// src/components/features/auth/LoginAuth.tsx

import React, { useState } from "react";
import { LoginButton } from "@/components/ui/LoginButton";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";

export function LoginAuth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Pega a função de login, o estado de carregando e o erro do Hook
  const { login, isLoading, error } = useAuth();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // Impede a tela de recarregar
    login({ email, password });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full max-w-sm">
      {/* Exibe a mensagem de erro vermelha se a autenticação falhar */}
      {error && (
        <div role="alert" className="p-3 text-xs font-semibold text-on-danger-container bg-danger-container rounded-xl border border-danger/40">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-on-surface mb-1">E-mail</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="seu@email.com"
          disabled={isLoading}
          className="w-full min-h-11 p-3 border border-outline-strong bg-surface-high rounded-xl focus:outline-none focus:ring-2 focus:ring-accent text-on-surface placeholder:text-on-surface-variant disabled:opacity-60"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-on-surface mb-1">Senha</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          placeholder="••••••••"
          disabled={isLoading}
          className="w-full min-h-11 p-3 border border-outline-strong bg-surface-high rounded-xl focus:outline-none focus:ring-2 focus:ring-accent text-on-surface placeholder:text-on-surface-variant disabled:opacity-60"
        />
      </div>

      <div className="text-right -mt-2">
        <Link href="/forgot-password" className="text-xs font-semibold text-accent hover:underline">
          Esqueci minha senha
        </Link>
      </div>

      <LoginButton text={isLoading ? "Entrando..." : "Entrar"} type="submit" disabled={isLoading} />

      <div className="text-center pt-2">
        <p className="text-sm text-on-surface-variant">
          Não tem uma conta?{" "}
          <Link href="/register" className="font-semibold text-accent hover:underline">
            Cadastre-se
          </Link>
        </p>
      </div>
    </form>
  );
}
