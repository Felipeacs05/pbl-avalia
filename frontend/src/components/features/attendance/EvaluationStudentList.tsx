// src/components/features/attendance/EvaluationStudentList.tsx
"use client";

import React from "react";
import type { SessionStudent } from "../../../types/attendance";
import { EvaluationStudentRow } from "./EvaluationStudentRow";
import { EmptyIllustration } from "../../ui/EmptyIllustration";

interface EvaluationStudentListProps {
  students: SessionStudent[];
  onConfigureEvaluation?: (student: SessionStudent) => void;
  selectedIds?: Set<string>; // alunos marcados para publicar/atualizar/despublicar
  publishedIds?: Set<string>; // alunos que já têm as notas publicadas
  onToggleSelect?: (student: SessionStudent) => void;
}

export function EvaluationStudentList({
  students,
  onConfigureEvaluation,
  selectedIds,
  publishedIds,
  onToggleSelect,
}: EvaluationStudentListProps) {
  if (students.length === 0) {
    return (
      <div className="w-full bg-surface rounded-2xl border border-outline p-8 flex flex-col items-center text-center gap-2">
        <EmptyIllustration variant="session" />
        <p className="text-base font-semibold text-on-surface">Nenhum aluno nesta sessão para avaliar</p>
        <p className="text-sm text-on-surface-variant max-w-sm">
          Quando houver alunos na sessão, eles aparecem aqui com os critérios do problema.
        </p>
      </div>
    );
  }

  return (
    <ul role="list" className="w-full flex flex-col gap-3 list-none p-0 m-0">
      {students.map((student) => (
        <EvaluationStudentRow
          key={student.id}
          student={student}
          onConfigureEvaluation={onConfigureEvaluation}
          isSelected={selectedIds?.has(student.id)}
          isPublished={publishedIds?.has(student.id)}
          onToggleSelect={onToggleSelect}
        />
      ))}
    </ul>
  );
}
