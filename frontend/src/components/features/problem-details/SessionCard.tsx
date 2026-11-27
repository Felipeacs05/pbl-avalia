// src/components/features/problem-details/SessionCard.tsx
"use client";

import React from "react";
import { BarChart3, ClipboardCheck } from "lucide-react";
import type { Session } from "../../../types/problem";

interface SessionCardProps {
  session: Session;
  index: number;
  onSelectSession?: (session: Session) => void;
  onEvaluate?: () => void; // abre a tela "Avaliar Alunos" desta sessão
  onExport?: () => void; // abre a extração de relatório desta sessão
}

const ACCENT_VARIANTS = [
  "border-l-primary",
  "border-l-accent",
  "border-l-secondary",
] as const;

export function SessionCard({
  session,
  index,
  onSelectSession,
  onEvaluate,
  onExport,
}: SessionCardProps) {
  const accentClass = ACCENT_VARIANTS[index % ACCENT_VARIANTS.length];
  const isInProgress = session.status === "in_progress";

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelectSession?.(session)}
      onKeyDown={(e) => {
        // só reage ao teclado no próprio balão, não no botão de dentro
        if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onSelectSession?.(session);
        }
      }}
      aria-label={`Sessão ${session.displayDate} - ${session.statusLabel}`}
      data-testid={`past-session-card-${session.id}`}
      className={`w-full text-left bg-surface border border-outline border-l-4 ${accentClass} text-on-surface rounded-3xl p-5 shadow-sm transition-all hover:bg-surface-high hover:border-outline-strong active:scale-[0.99] cursor-pointer group`}
    >
      {/* Top row: Date + Status chip */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <p className="text-3xl font-bold tracking-tight text-on-surface tabular-nums">
          {session.displayDate}
        </p>

        <span
          className={`text-xs font-semibold px-3 py-1 rounded-xl border shrink-0 ${
            isInProgress
              ? "bg-success-container text-on-success-container border-success/40"
              : "bg-surface-high text-on-surface-variant border-outline"
          }`}
        >
          {session.statusLabel}
        </span>
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-outline/70 mb-3.5" />

      {/* Footer actions */}
      <div className="flex items-center justify-end gap-2">
          {onEvaluate && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation(); // não abre a revisão da sessão
                onEvaluate();
              }}
              aria-label={`Avaliar alunos da sessão ${session.displayDate}`}
              title="Avaliar alunos"
              className="min-w-11 min-h-11 w-11 h-11 rounded-2xl bg-surface-high border border-outline flex items-center justify-center text-on-surface hover:bg-primary-container hover:text-accent active:scale-95 transition-colors cursor-pointer"
            >
              <ClipboardCheck size={18} aria-hidden="true" />
            </button>
          )}
          {onExport ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onExport();
              }}
              aria-label={`Extrair relatório da sessão ${session.displayDate}`}
              title="Extrair relatório da sessão"
              className="min-w-11 min-h-11 w-11 h-11 rounded-2xl bg-surface-high border border-outline flex items-center justify-center text-on-surface hover:bg-primary-container hover:text-accent active:scale-95 transition-colors cursor-pointer"
            >
              <BarChart3 size={18} aria-hidden="true" />
            </button>
          ) : (
            <div className="min-w-11 min-h-11 w-11 h-11 rounded-2xl bg-surface-high border border-outline flex items-center justify-center text-on-surface-variant group-hover:text-accent transition-colors">
              <BarChart3 size={18} aria-hidden="true" />
            </div>
          )}
      </div>
    </div>
  );
}
