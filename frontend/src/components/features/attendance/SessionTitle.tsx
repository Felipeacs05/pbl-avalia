// src/components/features/attendance/SessionTitle.tsx
import React from "react";

interface SessionTitleProps {
  /** Dia da sessão já formatado, ex.: "24/03". */
  dateLabel: string;
}

/** Título da sessão: "Sessão de 05/12" (só "Sessão" enquanto a data não chega). */
export function SessionTitle({ dateLabel }: SessionTitleProps) {
  return (
    <div className="w-full flex flex-col items-center">
      <h1 className="text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
        {dateLabel ? `Sessão de ${dateLabel}` : "Sessão"}
      </h1>
    </div>
  );
}
