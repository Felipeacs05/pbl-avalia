// src/components/features/performance-tables/PresetCriterionCard.tsx

// Card de um critério do Pré-set (US07): nome, peso e os botões de editar e remover.
"use client";

import React from "react";
import { Edit, Trash2 } from "lucide-react";
import type { PresetCriterion } from "../../../types/performanceTable";

interface PresetCriterionCardProps {
  criterion: PresetCriterion;
  onEdit: () => void;
  onRemove: () => void;
}

export function PresetCriterionCard({ criterion, onEdit, onRemove }: PresetCriterionCardProps) {
  return (
    <div className="w-full rounded-2xl border border-outline bg-surface px-4 py-3 flex items-center justify-between gap-3 text-on-surface shadow-sm">
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-bold tracking-tight text-on-surface">{criterion.name}</p>
        <p className="text-xs font-medium text-on-surface-variant mt-0.5">Peso {criterion.weight}%</p>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Editar ${criterion.name}`}
          className="min-w-11 min-h-11 w-11 h-11 rounded-xl flex items-center justify-center text-on-surface-variant hover:bg-surface-high hover:text-on-surface transition-colors cursor-pointer"
        >
          <Edit size={18} />
        </button>
        {/* Sem lixeira para critério fixo (o Papel só pode ter o peso editado) */}
        {criterion.isRemovable && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remover ${criterion.name}`}
            className="min-w-11 min-h-11 w-11 h-11 rounded-xl flex items-center justify-center text-on-surface-variant hover:bg-danger-container hover:text-danger transition-colors cursor-pointer"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
