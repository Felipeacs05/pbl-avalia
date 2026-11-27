// src/components/features/profile/ChangePasswordForm.tsx
"use client";

import React, { useState } from "react";
import { LoginButton } from "@/components/ui/LoginButton";

interface ChangePasswordFormProps {
  isSubmitting?: boolean;
  successMessage: string | null;
  error: string | null;
  onSubmit: (currentPassword: string, newPassword: string) => Promise<void>;
}

const inputClassName =
  "w-full min-h-11 lg:h-12 lg:min-h-12 p-3 lg:px-3.5 lg:py-0 bg-surface-high lg:bg-bg border border-outline-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent text-on-surface lg:text-[15px] placeholder:text-on-surface-variant disabled:opacity-60";

// A troca exige a senha atual (confirmação da senha anterior, pela US)
export function ChangePasswordForm({ isSubmitting = false, successMessage, error, onSubmit }: ChangePasswordFormProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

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
        <input
          id="current-password"
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="••••••••"
          disabled={isSubmitting}
          className={inputClassName}
        />
      </div>

      <div>
        <label htmlFor="new-password" className="block text-sm font-medium lg:font-semibold text-on-surface mb-1 lg:mb-1.5">Nova senha</label>
        <input
          id="new-password"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="••••••••"
          disabled={isSubmitting}
          className={inputClassName}
        />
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
