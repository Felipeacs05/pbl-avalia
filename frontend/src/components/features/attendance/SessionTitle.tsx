// src/components/features/attendance/SessionTitle.tsx
import React from "react";

interface SessionTitleProps {
  /** Dia da sessão já formatado, ex.: "24/03". */
  dateLabel: string;
}

/**
 * Mobile: título em pílula branca centralizado (Figma).
 * Desktop: título alinhado à esquerda, sem a pílula.
 */
export function SessionTitle({ dateLabel }: SessionTitleProps) {
  return (
    <div className="w-full flex flex-col items-center">
      <h1 className="text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
        Sessão
      </h1>
      <p className="mt-1 text-base sm:text-lg font-medium text-on-surface-variant tracking-tight">
        Dia {dateLabel || "24/03"}
      </p>
    </div>
  );
}
