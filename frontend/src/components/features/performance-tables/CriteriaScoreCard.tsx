// src/components/features/performance-tables/CriteriaScoreCard.tsx
"use client";

import React, { useState } from "react";
import { Check, X, Minus, Plus } from "lucide-react";

interface CriteriaScoreCardProps {
  title: string;
  weightLabel?: string;
  score?: number;
  type?: "score" | "toggle";
  togglePassed?: boolean;
  onToggle?: (passed: boolean) => void;
  // antes: onScoreClick, que só alternava entre 2 valores fixos
  onScoreChange?: (score: number) => void;
  min?: number;
  max?: number;
  step?: number;
  tone?: "blue" | "gray";
  scorePrefix?: string;
}

export function CriteriaScoreCard({
  title,
  weightLabel = "Peso 1",
  score = 100,
  type = "score",
  togglePassed = true,
  onToggle,
  onScoreChange,
  min = 0,
  max = 100,
  step = 1,
  tone = "blue",
  scorePrefix = "",
}: CriteriaScoreCardProps) {
  const isBlue = tone === "blue";

  // soma/subtrai "step" sem passar dos limites
  const clamp = (value: number) => Math.min(max, Math.max(min, value));
  const changeScore = (delta: number) => {
    onScoreChange?.(clamp(score + delta));
  };

  // Texto digitado: enquanto o campo está sendo editado (ex.: vazio), ele manda; ao sair, volta à nota
  const [draft, setDraft] = useState<string | null>(null);
  const handleType = (text: string) => {
    if (text.trim() === "") {
      setDraft("");
      return;
    }
    const typed = Number(text);
    if (Number.isNaN(typed)) return;
    setDraft(null);
    onScoreChange?.(clamp(Math.round(typed)));
  };
  const stepButtonClass =
    "min-w-9 min-h-9 w-9 h-9 rounded-full flex items-center justify-center bg-surface-high border border-outline-strong text-on-surface hover:bg-primary-container hover:text-accent transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-surface-high";

  const cardTone = isBlue
    ? "bg-surface border-outline border-l-4 border-l-primary"
    : "bg-surface border-outline";

  const badgeTone = "bg-surface-high border-outline-strong focus-within:border-accent";

  return (
    <div
      className={`w-full rounded-2xl border p-3.5 sm:p-4 flex items-center justify-between text-on-surface shadow-sm transition-colors duration-200 ${cardTone}`}
    >
      <div className="min-w-0 flex-1 pr-2">
        <p className="truncate text-base font-bold text-on-surface tracking-tight">
          {title}
        </p>
        {weightLabel && (
          <p className="text-xs font-medium mt-0.5 text-on-surface-variant">
            {weightLabel}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {type === "toggle" ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggle?.(false)}
              aria-label="Não atendeu ao papel"
              className={`min-w-10 min-h-10 w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                !togglePassed
                  ? "bg-danger-container border border-danger/50 text-on-danger-container shadow-sm"
                  : "bg-surface-high border border-outline-strong text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <X size={18} />
            </button>
            <button
              type="button"
              onClick={() => onToggle?.(true)}
              aria-label="Atendeu ao papel"
              className={`min-w-10 min-h-10 w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                togglePassed
                  ? "bg-primary text-on-primary shadow-sm"
                  : "bg-surface-high border border-outline-strong text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <Check size={18} />
            </button>
          </div>
        ) : (
          // − nota + no lugar do botão que alternava valores
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => changeScore(-step)}
              disabled={score <= min}
              aria-label={`Diminuir nota de ${title}`}
              className={stepButtonClass}
            >
              <Minus size={16} />
            </button>
            <label
              className={`flex items-center gap-0.5 border rounded-xl px-2.5 py-1.5 text-on-surface font-bold text-sm tracking-wide ${badgeTone}`}
            >
              {scorePrefix}
              <input
                type="number"
                inputMode="numeric"
                min={min}
                max={max}
                step={step}
                value={draft ?? String(score)}
                onChange={(e) => handleType(e.target.value)}
                onBlur={() => setDraft(null)}
                aria-label={`Nota de ${title}`}
                className="w-12 bg-transparent text-center text-on-surface font-bold text-sm outline-none appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              %
            </label>
            <button
              type="button"
              onClick={() => changeScore(step)}
              disabled={score >= max}
              aria-label={`Aumentar nota de ${title}`}
              className={stepButtonClass}
            >
              <Plus size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
