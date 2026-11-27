import React from "react";
import type { Problem } from "@/types/discipline";

interface ProblemListProps {
  problems: Problem[];
  onEdit: (problem: Problem) => void;
  onDelete: (problem: Problem) => void;
}

export function ProblemList({ problems, onEdit, onDelete }: ProblemListProps) {
  return (
    <ol className="space-y-3">
      {problems.map((problem) => (
        <li key={problem.id} className="p-4 bg-surface border border-outline rounded-xl flex items-center justify-between">
          <span className="font-semibold text-on-surface">{problem.title}</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onEdit(problem)}
              className="px-3 py-1.5 text-xs font-semibold bg-surface-high hover:bg-surface-high rounded-lg text-on-surface"
            >
              Editar
            </button>
            <button
              type="button"
              onClick={() => onDelete(problem)}
              className="px-3 py-1.5 text-xs font-semibold bg-danger-container hover:bg-danger-container rounded-lg text-danger"
            >
              Excluir
            </button>
          </div>
        </li>
      ))}
    </ol>
  );
}

