// src/components/features/problem-details/ProblemInfoCard.tsx
"use client";

import React from "react";
import { Play } from "lucide-react";

interface ProblemInfoCardProps {
  title: string;
  description: string;
  onStartSession: () => void;
  isStartingSession: boolean;
  startLabel?: string; // ex.: "Continuar sessão" quando já há uma sessão aberta
}

export function ProblemInfoCard({
  title,
  description,
  onStartSession,
  isStartingSession,
  startLabel,
}: ProblemInfoCardProps) {
  return (
    <div className="bg-surface rounded-3xl shadow-sm border border-outline p-6 w-full">
      <h1 className="text-xl font-bold text-on-surface leading-tight mb-2">
        {title}
      </h1>

      <div className="w-full h-px bg-outline mb-3" />

      <p className="text-sm text-on-surface-variant leading-relaxed mb-5">
        {description}
      </p>

      <button
        onClick={onStartSession}
        disabled={isStartingSession}
        className="w-full min-h-11 bg-primary hover:brightness-110 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed text-on-primary py-3.5 rounded-2xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-3 group cursor-pointer"
      >
        <span className="w-8 h-8 rounded-full bg-on-primary/15 flex items-center justify-center group-hover:bg-on-primary/25 transition-colors">
          <Play size={16} className="text-on-primary fill-on-primary ml-0.5" />
        </span>
        {startLabel ?? (isStartingSession ? "Iniciando..." : "Iniciar sessão")}
      </button>
    </div>
  );
}
