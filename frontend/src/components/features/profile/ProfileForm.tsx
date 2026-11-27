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
  "w-full min-h-11 p-3 bg-surface-high border border-outline-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-accent text-on-surface placeholder:text-on-surface-variant disabled:opacity-60";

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
        <label htmlFor="profile-name" className="block text-sm font-medium text-on-surface mb-1">Nome</label>
        <input
          id="profile-name"
          type="text"
          value={currentName}
          onChange={(e) => setCurrentName(e.target.value)}
          disabled={isSaving}
          className={inputClassName}
        />
      </div>

      <div>
        <span className="block text-sm font-medium text-on-surface mb-1">E-mail</span>
        <p className="w-full p-3 border border-outline rounded-xl bg-surface-high text-on-surface-variant">{email}</p>
      </div>

      <LoginButton text="Salvar" type="submit" disabled={isSaving} />
    </form>
  );
}
