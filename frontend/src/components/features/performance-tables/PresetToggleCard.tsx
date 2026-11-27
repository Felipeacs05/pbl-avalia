// src/components/features/performance-tables/PresetToggleCard.tsx

// Card liga/desliga de um item do Pré-set (Auto Avaliação e Avaliação em pares).
// Sem onToggle, só mostra o estado (usado na tela de desempenho do aluno).
"use client";

import React from "react";

interface PresetToggleCardProps {
  title: string;
  isChecked: boolean;
  onToggle?: () => void;
}

export function PresetToggleCard({ title, isChecked, onToggle }: PresetToggleCardProps) {
  return (
    <div className="w-full rounded-2xl border border-outline bg-surface px-4 py-3 flex items-center justify-between gap-3 text-on-surface shadow-sm">
      <p className="min-w-0 flex-1 truncate text-base font-bold tracking-tight text-on-surface">{title}</p>

      <button
        type="button"
        role="switch"
        aria-checked={isChecked}
        aria-label={title}
        disabled={!onToggle}
        onClick={onToggle}
        className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent ${
          onToggle ? "cursor-pointer" : "cursor-default"
        } ${isChecked ? "bg-primary" : "bg-surface-highest border border-outline-strong"}`}
      >
        <span
          className={`pointer-events-none inline-block h-6 w-6 transform rounded-full shadow-md transition duration-200 ${
            isChecked ? "translate-x-6 bg-on-primary" : "translate-x-0 bg-on-surface-variant"
          }`}
        />
      </button>
    </div>
  );
}
