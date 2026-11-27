// src/components/features/performance-tables/CriteriaWeightsPage.tsx
"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";
import { useCriteriaWeights } from "../../../hooks/useCriteriaWeights";
import { CriteriaWeightsForm } from "./CriteriaWeightsForm";
import { Toast } from "../../ui/Toast";

export interface CriteriaWeightsPageProps {
  performanceTableId: string;
  onBack?: () => void;
}

export function CriteriaWeightsPage({
  performanceTableId,
  onBack,
}: CriteriaWeightsPageProps) {
  const { criteria, isLoading, error, saveWeights, successMessage, clearSuccessMessage } =
    useCriteriaWeights(performanceTableId);

  return (
    <div className="w-full min-h-screen bg-bg text-on-surface flex flex-col font-sans">
      {/* aviso de sucesso ao salvar */}
      {successMessage && (
        <Toast message={successMessage} type="success" onClose={clearSuccessMessage} />
      )}
      <header className="w-full bg-surface/80 backdrop-blur-md border-b border-outline/70 sticky top-0 z-40 px-4 sm:px-6 py-3 flex items-center justify-between">
        {onBack ? (
          <button
            onClick={onBack}
            type="button"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-high active:scale-95 transition-all text-on-surface cursor-pointer"
            aria-label="Voltar"
          >
            <ArrowLeft size={22} />
          </button>
        ) : (
          <div className="w-10" />
        )}

        <h1 className="text-base font-bold text-on-surface">
          Pesos dos Critérios
        </h1>

        <div className="w-10" aria-hidden="true" />
      </header>

      <main className="flex-1 w-full max-w-md md:max-w-xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        <div className="w-full bg-surface rounded-3xl border border-outline/80 shadow-xs py-3.5 px-6 text-center">
          <h2 className="text-2xl font-bold text-on-surface tracking-tight">
            Pré-set de Avaliação
          </h2>
          <p className="mt-1 text-xs text-on-surface-variant font-medium">
            Defina o peso de cada critério na nota final. A soma deve ser exatamente 100%.
          </p>
        </div>

        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-3 border-outline-strong border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-on-surface-variant animate-pulse font-medium">
              Carregando critérios...
            </p>
          </div>
        ) : (
          <CriteriaWeightsForm
            key={criteria.map((c) => `${c.criterionId}:${c.criteriaWeight}`).join(",")}
            criteria={criteria}
            onSubmit={saveWeights}
            errorMessage={error}
          />
        )}
      </main>
    </div>
  );
}
