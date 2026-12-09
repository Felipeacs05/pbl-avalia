// src/components/features/evaluations/ReleaseEvaluationModal.tsx
"use client";

import React, { useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import type { EvaluationType } from "../../../types/evaluation";
import { EvaluationToggleCard } from "./EvaluationToggleCard";

interface ReleaseEvaluationModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedType: EvaluationType;
  // Tipos marcados quando os dois podem ser liberados juntos (tem prioridade sobre selectedType)
  selectedTypes?: Array<"self_evaluation" | "peer_evaluation">;
  onToggleType: (type: "self_evaluation" | "peer_evaluation") => void;
  onConfirm: () => void;
  isSubmitting?: boolean;
  error?: string | null;
}

export function ReleaseEvaluationModal({
  isOpen,
  onClose,
  selectedType,
  selectedTypes,
  onToggleType,
  onConfirm,
  isSubmitting = false,
  error = null,
}: ReleaseEvaluationModalProps) {
  const isSelected = (type: "self_evaluation" | "peer_evaluation") =>
    selectedTypes ? selectedTypes.includes(type) : selectedType === type;

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Modal Card Container */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] bg-surface border border-outline rounded-3xl p-6 sm:p-7 shadow-2xl relative flex flex-col gap-6 text-on-surface transform transition-all animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="modal-title"
              className="text-2xl font-bold tracking-tight text-on-surface leading-tight"
            >
              Liberar avaliações
            </h2>
            <p className="text-sm text-on-surface-variant mt-1 leading-snug">
              Escolha o que fica disponível para os alunos neste problema.
            </p>
          </div>

          {/* Close 'X' Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="min-w-11 min-h-11 w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-high rounded-full transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <X size={22} />
          </button>
        </div>

        {/* Options List */}
        <div className="flex flex-col gap-3.5">
          {/* Option 1: Autoavaliação */}
          <EvaluationToggleCard
            id="evaluation-option-self"
            title="Autoavaliação"
            description="O aluno lança nota nos mesmos critérios da tabela de desempenho."
            isChecked={isSelected("self_evaluation")}
            onToggle={() => onToggleType("self_evaluation")}
            disabled={isSubmitting}
          />

          {/* Option 2: Avaliação entre Pares */}
          <EvaluationToggleCard
            id="evaluation-option-peer"
            title="Avaliação entre Pares"
            description="Cada aluno avalia os colegas da turma."
            isChecked={isSelected("peer_evaluation")}
            onToggle={() => onToggleType("peer_evaluation")}
            disabled={isSubmitting}
          />
        </div>

        {/* Falha ao gravar: o modal continua aberto com a seleção para tentar de novo */}
        {error && (
          <p role="alert" className="text-sm font-semibold text-on-danger-container bg-danger-container border border-danger/40 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}

        {/* Action Button */}
        <div>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="w-full min-h-11 bg-primary hover:bg-primary-hover active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed text-on-primary py-3.5 rounded-2xl font-semibold text-base shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                <span>Liberando...</span>
              </>
            ) : (
              <span>Liberar</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
