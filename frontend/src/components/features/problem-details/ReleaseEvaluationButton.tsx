// src/components/features/problem-details/ReleaseEvaluationButton.tsx
"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import type { EvaluationType, ReleasableEvaluationType } from "../../../types/evaluation";

interface ReleaseEvaluationButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  activeType?: EvaluationType;
  // Quando as duas avaliações estão liberadas juntas
  activeTypes?: ReleasableEvaluationType[];
  isReleased?: boolean;
  label?: string;
  desktopOutline?: boolean;
}

export function ReleaseEvaluationButton({
  onClick,
  isLoading = false,
  activeType,
  activeTypes,
  isReleased = false,
  label,
  desktopOutline = false,
}: ReleaseEvaluationButtonProps) {
  const getButtonText = () => {
    if (label) return label;
    if (isLoading) return "Carregando...";
    if (isReleased) {
      if (activeTypes && activeTypes.length > 1) return "Avaliações Liberadas";
      if (activeType === "self_evaluation") return "Autoavaliação Liberada";
      if (activeType === "peer_evaluation") return "Avaliação entre Pares Liberada";
      return "Avaliação Liberada";
    }
    return "Liberar Avaliações";
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      className={`w-full min-h-11 py-3.5 px-5 rounded-2xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        isReleased
          ? "bg-success-container text-on-success-container border border-success/40 hover:brightness-110"
          : "bg-primary-container text-on-primary-container border border-outline-strong hover:bg-primary hover:text-on-primary"
      } ${
        desktopOutline
          ? `lg:h-12 lg:min-h-12 lg:py-0 lg:px-6 lg:rounded-full lg:text-[15px] lg:shadow-none ${
              isReleased
                ? ""
                : "lg:bg-transparent lg:text-on-surface lg:border-outline-strong lg:hover:bg-surface-high lg:hover:text-on-surface"
            }`
          : ""
      }`}
    >
      {isReleased && <CheckCircle2 size={18} className="text-success shrink-0" aria-hidden="true" />}
      <span>{getButtonText()}</span>
    </button>
  );
}
