// src/components/features/attendance/EvaluationStudentRow.tsx
"use client";

import React from "react";
import { Avatar } from "../../ui/Avatar";
import { Check, Settings } from "lucide-react";
import type { SessionStudent } from "../../../types/attendance";
import type { SessionRole } from "../../../types/sessionRole";
import { SESSION_ROLE_LABELS } from "../session-roles/sessionRoleOptions";
import { PRESENT_LIKE_STATUSES } from "./attendanceStatusOptions";

function formatRoleLabel(role?: string | null): string | null {
  if (!role) return null;
  return SESSION_ROLE_LABELS[role as SessionRole] ?? role;
}

interface EvaluationStudentRowProps {
  student: SessionStudent;
  onConfigureEvaluation?: (student: SessionStudent) => void;
  isSelected?: boolean; // marcado para o disparo de publicar/atualizar/despublicar
  isPublished?: boolean; // notas já publicadas para este aluno
  onToggleSelect?: (student: SessionStudent) => void;
}

export function EvaluationStudentRow({
  student,
  onConfigureEvaluation,
  isSelected = false,
  isPublished = false,
  onToggleSelect,
}: EvaluationStudentRowProps) {
  const isPresentLike =
    student.status !== null && PRESENT_LIKE_STATUSES.includes(student.status);
  const isExplicitAbsent =
    student.status === "ABSENT" || student.status === "JUSTIFIED_ABSENCE";

  const rowTone = isExplicitAbsent
    ? "bg-surface/65 border-outline/70 text-on-surface-variant"
    : "bg-surface border-outline text-on-surface";

  const actionButtonTone = isExplicitAbsent
    ? "bg-surface-high/70 text-on-surface-variant hover:bg-surface-highest hover:text-on-surface"
    : "bg-surface-high text-on-surface hover:bg-primary-container hover:text-accent";

  // Determina o texto de subtítulo:
  // Se presente -> mostra o cargo (Coordenador, Quadro, Mesa ou Membro)
  // Se ausente com justificativa -> "Ausente com justificativa"
  // Se ausente confirmado -> "Ausente"
  // Se chamada ainda não foi registrada -> "Chamada pendente"
  const formattedRole = formatRoleLabel(student.role);
  const subtitle = isPresentLike
    ? formattedRole || "Membro"
    : student.status === "JUSTIFIED_ABSENCE"
    ? "Ausente com justificativa"
    : student.status === "ABSENT"
    ? "Ausente"
    : formattedRole
    ? `${formattedRole} (Chamada pendente)`
    : "Chamada pendente";

  return (
    <li
      // selecionado: contorno azul; não selecionado: balão mais apagado
      className={`w-full rounded-2xl border-2 p-2 sm:p-2.5 pr-3 sm:pr-4 flex items-center gap-2.5 sm:gap-3.5 shadow-sm transition-all duration-200 ${rowTone} ${
        isSelected ? "ring-2 ring-accent border-accent" : "opacity-80"
      }`}
    >
      <button
        type="button"
        onClick={() => onToggleSelect?.(student)}
        aria-pressed={isSelected}
        aria-label={`Selecionar ${student.name} para publicar as notas`}
        className={`w-7 h-7 shrink-0 rounded-full border-2 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-accent ${
          isSelected ? "bg-primary border-primary text-on-primary" : "bg-transparent border-outline-strong text-transparent"
        }`}
      >
        <Check size={16} strokeWidth={3} />
      </button>

      <Avatar
        src={student.avatarUrl}
        name={student.name}
        sizeClassName="w-11 h-11 sm:w-12 sm:h-12"
        dimmed={isExplicitAbsent}
      />

      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-sm sm:text-base font-bold tracking-tight">
          {student.name}
          {isPublished && (
            <span className="ml-2 align-middle rounded-lg bg-success-container text-on-success-container px-2 py-0.5 text-[10px] font-semibold">
              Publicada
            </span>
          )}
        </p>
        <p className="truncate text-[11px] sm:text-xs text-on-surface-variant mt-0.5">
          {subtitle}
        </p>
      </div>

      {/* Apenas o ícone da engrenagem à direita, conforme o Figma */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={() => onConfigureEvaluation?.(student)}
          aria-label={`Avaliar ${student.name}`}
          title={`Avaliação individual de ${student.name}`}
          className={`min-h-11 min-w-11 w-11 h-11 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${actionButtonTone}`}
        >
          <Settings size={20} />
        </button>
      </div>
    </li>
  );
}
