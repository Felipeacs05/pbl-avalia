// src/components/features/profile/ProfilePhotoUpload.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { getInitials } from "@/components/ui/Avatar";
import { validateProfilePhoto } from "@/utils/profilePhoto";

interface ProfilePhotoUploadProps {
  name: string;
  photoUrl?: string | null;
  isUploading?: boolean;
  /** Foto escolhida e válida, ou null quando a seleção foi recusada. */
  onChange: (file: File | null) => void;
}

// Preview instantâneo da foto escolhida e o loading visual do envio. Arquivo fora da regra (JPG/PNG até 5MB)
// é recusado na hora e a seleção anterior é descartada.
export function ProfilePhotoUpload({ name, photoUrl, isUploading = false, onChange }: ProfilePhotoUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const previewRef = useRef<string | null>(null);

  // Libera a URL do preview ao sair da tela
  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  function replacePreview(url: string | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = url;
    setPreviewUrl(url);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const validationError = validateProfilePhoto(file);
    if (validationError) {
      setError(validationError);
      replacePreview(null);
      onChange(null);
      return;
    }
    setError(null);
    replacePreview(URL.createObjectURL(file));
    onChange(file);
  }

  const shownUrl = previewUrl ?? photoUrl ?? null;

  return (
    <div className="flex flex-col items-center gap-2 lg:grid lg:grid-cols-[96px_1fr] lg:items-center lg:justify-items-start lg:gap-x-5 lg:gap-y-2 lg:mb-2">
      <div className="relative w-28 h-28 lg:w-24 lg:h-24 lg:row-span-2 rounded-full overflow-hidden border-2 border-outline-strong/70 bg-primary-container flex items-center justify-center shrink-0">
        {shownUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shownUrl} alt="Foto de perfil" className="w-full h-full object-cover" />
        ) : (
          <span className="text-3xl lg:text-[32px] font-bold text-on-primary-container">{getInitials(name)}</span>
        )}
        {isUploading && (
          <div
            role="progressbar"
            aria-label="Enviando foto"
            className="absolute inset-0 bg-black/50 flex items-center justify-center"
          >
            <div className="w-8 h-8 border-4 border-white/40 border-t-white rounded-full animate-spin" />
          </div>
        )}
      </div>

      <label
        htmlFor="profile-photo"
        className={`flex items-center gap-1 lg:gap-2 text-sm font-semibold text-accent lg:self-end lg:min-h-11 lg:px-5 lg:rounded-full lg:bg-primary-container lg:text-on-primary-container ${
          isUploading
            ? "opacity-60 cursor-not-allowed"
            : "cursor-pointer hover:text-accent hover:underline lg:hover:no-underline lg:hover:text-on-primary-container lg:hover:brightness-110"
        }`}
      >
        <Camera size={16} aria-hidden="true" />
        Alterar foto de perfil
      </label>
      <input
        id="profile-photo"
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleChange}
        disabled={isUploading}
        className="sr-only"
      />
      <p className="text-xs text-on-surface-variant lg:self-start">JPG ou PNG, até 5 MB</p>

      {error && (
        <div role="alert" className="p-3 text-xs text-danger bg-danger-container rounded-lg border border-danger/40 lg:col-span-2 lg:w-full">
          {error}
        </div>
      )}
    </div>
  );
}
