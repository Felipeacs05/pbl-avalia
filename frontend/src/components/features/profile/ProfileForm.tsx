// src/components/features/profile/ProfileForm.tsx
"use client";

import React, { useState } from "react";
import { LoginButton } from "@/components/ui/LoginButton";
import { ProfilePhotoUpload } from "./ProfilePhotoUpload";

interface ProfileFormProps {
  name: string;
  email: string;
  photoUrl?: string | null;
  isSaving?: boolean;
  successMessage: string | null;
  error: string | null;
  onSubmit: (values: { name: string; photo: File | null }) => Promise<void>;
}

const inputClassName =
  "w-full min-h-11 lg:h-12 lg:min-h-12 p-3 lg:px-3.5 lg:py-0 bg-surface-high lg:bg-bg border border-outline-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent text-on-surface lg:text-[15px] placeholder:text-on-surface-variant disabled:opacity-60";

// Dados cadastrais: nome e foto podem mudar; o e-mail identifica a conta e fica só para leitura
export function ProfileForm({ name, email, photoUrl, isSaving = false, successMessage, error, onSubmit }: ProfileFormProps) {
  const [currentName, setCurrentName] = useState(name);
  const [photo, setPhoto] = useState<File | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = currentName.trim();
    if (isSaving || !trimmedName) return;
    void onSubmit({ name: trimmedName, photo });
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Dados do perfil" className="space-y-4 w-full">
      <ProfilePhotoUpload name={currentName} photoUrl={photoUrl} isUploading={isSaving} onChange={setPhoto} />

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
        <label htmlFor="profile-name" className="block text-sm font-medium lg:font-semibold text-on-surface mb-1 lg:mb-1.5">Nome</label>
        <input
          id="profile-name"
          type="text"
          maxLength={255}
          value={currentName}
          onChange={(e) => setCurrentName(e.target.value)}
          disabled={isSaving}
          className={inputClassName}
        />
      </div>

      <div>
        <span className="block text-sm font-medium lg:font-semibold text-on-surface mb-1 lg:mb-1.5">E-mail</span>
        <p className="w-full p-3 lg:h-12 lg:px-3.5 lg:py-0 lg:flex lg:items-center border border-outline rounded-xl bg-surface-high text-on-surface-variant lg:text-[15px]">{email}</p>
      </div>

      <LoginButton
        text="Salvar"
        type="submit"
        disabled={isSaving}
        className="lg:h-12 lg:min-h-12 lg:py-0 lg:px-6 lg:rounded-full lg:text-[15px]"
      />
    </form>
  );
}
