// src/components/ui/Avatar.tsx
"use client";

import React, { useState } from "react";
import { User } from "lucide-react";

/** "Camila Rocha" -> "CR". */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

interface AvatarProps {
  src?: string;
  /** Texto alternativo. Deixe vazio quando o nome já aparece ao lado da foto. */
  alt?: string;
  /** Classes de tamanho do Tailwind. */
  sizeClassName?: string;
  /** Foto desfocada e em tons de cinza (ex.: item inativo). */
  dimmed?: boolean;
  /** Nome da pessoa: sem foto, mostra as iniciais. */
  name?: string;
  /** Iniciais prontas (ex.: "CR", "MS"). */
  initials?: string;
  /** Carregamento preguiçoso da imagem. */
  lazy?: boolean;
  loading?: "lazy" | "eager";
}

export function Avatar({
  src,
  alt = "",
  sizeClassName = "w-12 h-12",
  dimmed = false,
  name,
  initials,
  lazy = false,
  loading,
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;
  const displayInitials = initials ?? (name ? getInitials(name) : null);
  const imgLoading = loading ?? (lazy ? "lazy" : undefined);

  return (
    <div
      className={`${sizeClassName} relative shrink-0 overflow-hidden rounded-full border-2 border-outline-strong/70 bg-primary-container flex items-center justify-center`}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={imgLoading}
          className={`w-full h-full object-cover transition-[filter] ${
            dimmed ? "blur-[2px] grayscale" : ""
          }`}
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : displayInitials ? (
        <span className="text-on-primary-container text-sm font-bold select-none" aria-hidden="true">
          {displayInitials}
        </span>
      ) : (
        <User className="text-on-primary-container" size={22} aria-hidden="true" />
      )}
    </div>
  );
}
