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
      className={`w-full text-left bg-surface border border-outline border-l-4 ${accentClass} text-on-surface rounded-3xl lg:rounded-[20px] p-5 lg:px-6 lg:py-5 shadow-sm transition-all hover:bg-surface-high hover:border-outline-strong active:scale-[0.99] cursor-pointer group lg:flex lg:items-center lg:gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
    >
      {/* Top row: Date + Status chip */}
      <div className="flex items-center justify-between gap-3 mb-4 lg:mb-0 lg:justify-start lg:gap-4 lg:flex-1">
        <p className="text-3xl lg:text-[32px] lg:leading-none font-bold tracking-tight text-on-surface tabular-nums">
          {session.displayDate}
        </p>

        <span
          className={`text-xs font-semibold px-3 py-1 rounded-xl lg:rounded-lg border lg:border-0 shrink-0 ${
            isInProgress
              ? "bg-success-container text-on-success-container border-success/40"
              : "bg-surface-high text-on-surface-variant border-outline"
          }`}
        >
          {session.statusLabel}
        </span>
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-outline/70 mb-3.5 lg:hidden" />

      {/* Footer actions */}
      <div className="flex items-center justify-end gap-2 lg:shrink-0">
          {onEvaluate && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation(); // não abre a revisão da sessão
                onEvaluate();
              }}
              aria-label={`Avaliar alunos da sessão ${session.displayDate}`}
              title="Avaliar alunos"
              className="min-w-11 min-h-11 w-11 h-11 rounded-2xl lg:rounded-full bg-surface-high lg:bg-primary-container border border-outline lg:border-0 flex items-center justify-center text-on-surface lg:text-on-primary-container hover:bg-primary-container hover:text-accent lg:hover:brightness-110 active:scale-95 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
              className="min-w-11 min-h-11 w-11 h-11 rounded-2xl lg:rounded-full bg-surface-high lg:bg-primary-container border border-outline lg:border-0 flex items-center justify-center text-on-surface lg:text-on-primary-container hover:bg-primary-container hover:text-accent lg:hover:brightness-110 active:scale-95 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <BarChart3 size={18} aria-hidden="true" />
            </button>
          ) : (
            <div className="min-w-11 min-h-11 w-11 h-11 rounded-2xl lg:rounded-full bg-surface-high lg:bg-primary-container border border-outline lg:border-0 flex items-center justify-center text-on-surface-variant lg:text-on-primary-container group-hover:text-accent transition-colors">
              <BarChart3 size={18} aria-hidden="true" />
            </div>
          )}
      </div>
    </div>
  );
}
