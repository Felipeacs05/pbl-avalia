// src/components/features/email-verification/VerifyEmailForm.tsx
"use client";

import React, { useState } from "react";
import { LoginButton } from "@/components/ui/LoginButton";

interface VerifyEmailFormProps {
  email: string;
  isSubmitting?: boolean;
  successMessage?: string | null;
  error?: string | null;
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
}

export function VerifyEmailForm({
  email,
  isSubmitting = false,
  successMessage = null,
  error = null,
  onVerify,
  onResend,
}: VerifyEmailFormProps) {
  const [code, setCode] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedCode = code.trim();
    if (isSubmitting || !trimmedCode) return;
    void onVerify(trimmedCode);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full max-w-sm">
      <p className="text-sm text-on-surface-variant text-center">
        Enviamos um código de verificação para <strong className="text-on-surface">{email}</strong>.
        Digite-o abaixo para confirmar sua conta.
      </p>

      {error && (
        <div role="alert" className="p-3 text-xs text-danger bg-danger-container rounded-lg border border-danger/40">
          {error}
        </div>
      )}
      {successMessage && (
        <div role="status" className="p-3 text-sm text-on-success-container bg-success-container rounded-lg border border-success/40">
          {successMessage}
        </div>
      )}

      <div>
        <label htmlFor="verification-code" className="block text-sm font-medium text-on-surface mb-1">Código de verificação</label>
        <input
          id="verification-code"
          type="text"
          inputMode="text"
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Cole o código recebido por e-mail"
          disabled={isSubmitting}
          className="w-full p-3 border border-outline-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-accent text-on-surface text-center tracking-wide placeholder:text-on-surface-variant disabled:opacity-60"
        />
      </div>

      <LoginButton text="Verificar" type="submit" disabled={isSubmitting} />

      <button
        type="button"
        onClick={() => void onResend()}
        disabled={isSubmitting}
        className="w-full text-sm font-semibold text-accent hover:text-accent hover:underline disabled:opacity-60 disabled:cursor-not-allowed disabled:no-underline"
      >
        Reenviar e-mail
      </button>
    </form>
  );
}
