// src/components/features/profile/ChangePasswordForm.tsx
"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { LoginButton } from "@/components/ui/LoginButton";

interface ChangePasswordFormProps {
  isSubmitting?: boolean;
  successMessage: string | null;
  error: string | null;
  onSubmit: (currentPassword: string, newPassword: string) => Promise<void>;
}

const inputClassName =
  "w-full min-h-11 lg:h-12 lg:min-h-12 p-3 pr-11 lg:px-3.5 lg:pr-11 lg:py-0 bg-surface-high lg:bg-bg border border-outline-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent text-on-surface lg:text-[15px] placeholder:text-on-surface-variant disabled:opacity-60";

// A troca exige a senha atual (confirmação da senha anterior, pela US)
export function ChangePasswordForm({ isSubmitting = false, successMessage, error, onSubmit }: ChangePasswordFormProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting || !currentPassword || !newPassword) return;
    void onSubmit(currentPassword, newPassword);
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Alterar senha" className="space-y-4 w-full">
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
        <label htmlFor="current-password" className="block text-sm font-medium lg:font-semibold text-on-surface mb-1 lg:mb-1.5">Senha atual</label>
        <div className="relative">
          <input
            id="current-password"
            name="currentPassword"
            type={showCurrentPassword ? "text" : "password"}
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••"
            disabled={isSubmitting}
            className={inputClassName}
          />
          <button
            type="button"
            onClick={() => setShowCurrentPassword((prev) => !prev)}
            aria-label={showCurrentPassword ? "Ocultar caracteres" : "Mostrar caracteres"}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
          >
            {showCurrentPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="new-password" className="block text-sm font-medium lg:font-semibold text-on-surface mb-1 lg:mb-1.5">Nova senha</label>
        <div className="relative">
          <input
            id="new-password"
            name="newPassword"
            type={showNewPassword ? "text" : "password"}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••••"
            disabled={isSubmitting}
            className={inputClassName}
          />
          <button
            type="button"
            onClick={() => setShowNewPassword((prev) => !prev)}
            aria-label={showNewPassword ? "Ocultar caracteres" : "Mostrar caracteres"}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
          >
            {showNewPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <LoginButton
        text="Alterar senha"
        type="submit"
        disabled={isSubmitting}
        className="lg:h-12 lg:min-h-12 lg:py-0 lg:px-6 lg:rounded-full lg:text-[15px]"
      />
    </form>
  );
}
