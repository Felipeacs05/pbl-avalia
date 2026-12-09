// src/components/features/reports/ClassReportTable.tsx
"use client";

import React from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import type { ClassReport } from "../../../types/report";
import { EMPTY_VALUE, EMPTY_VALUE_TITLE, formatGrade } from "./reportFormat";
import { EmptyIllustration } from "../../ui/EmptyIllustration";

interface ClassReportTableProps {
  report: ClassReport | null;
  isLoading: boolean;
  error: string | null;
}

const TH = "px-4 py-3 text-left text-xs font-semibold text-on-surface-variant whitespace-nowrap";
const TD = "px-4 py-3 text-sm text-on-surface whitespace-nowrap";

// Tabela dinâmica: uma coluna por problema da sala, na ordem do backend, entre o aluno e a média.
// A média é a ponderada devolvida pela API: a tela só formata, nunca recalcula.
export function ClassReportTable({ report, isLoading, error }: ClassReportTableProps) {
  if (isLoading) {
    return (
      <div role="status" className="flex items-center justify-center gap-2 py-10 text-sm text-on-surface-variant">
        <Loader2 size={18} className="animate-spin" aria-hidden="true" />
        <span>Carregando relatório...</span>
      </div>
    );
  }

  // Sob erro (ex.: 403) nada do relatório é exibido
  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-danger/40 bg-danger-container px-4 py-3 text-sm font-semibold text-on-danger-container">
        {error}
      </div>
    );
  }

  if (!report) return null;

  const isOpen = (problemId: string) => report.openProblemIds.includes(problemId);

  return (
    <div className="flex flex-col gap-3">
      {/* Avisos não são erro: o relatório continua na tela */}
      {report.warnings.map((warning, index) => (
        <p
          key={`${warning.code}-${warning.problemId ?? ""}-${index}`}
          className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning-container px-4 py-3 text-sm text-on-warning-container"
        >
          <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{warning.message}</span>
        </p>
      ))}

      {report.students.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-outline p-8 flex flex-col items-center text-center gap-2">
          <EmptyIllustration variant="report" />
          <p className="text-base font-semibold text-on-surface">Ainda não há notas para mostrar</p>
          <p className="text-sm text-on-surface-variant max-w-sm">
            O relatório aparece quando houver alunos com notas lançadas nos problemas.
          </p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto rounded-2xl border border-outline bg-surface shadow-sm">
          <table aria-label="Alunos ativos" className="min-w-full divide-y divide-outline">
            <thead className="bg-surface-high">
              <tr>
                <th scope="col" className={TH}>Aluno</th>
                {report.problems.map((problem) => (
                  <th key={problem.id} scope="col" className={TH}>
                    {problem.title}
                    {isOpen(problem.id) && (
                      <span className="ml-1 font-semibold text-on-warning-container"> (em andamento)</span>
                    )}
                  </th>
                ))}
                <th scope="col" className={TH}>Média</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {report.students.map((student) => (
                <tr key={student.studentId}>
                  <th scope="row" className={`${TD} font-semibold text-left`}>{student.studentName}</th>
                  {report.problems.map((problem) => {
                    const grade = student.gradesByProblem[problem.id];
                    return (
                      <td key={problem.id} className={TD} title={grade === undefined ? EMPTY_VALUE_TITLE : undefined}>
                        {formatGrade(grade)}
                      </td>
                    );
                  })}
                  <td
                    className={`${TD} font-bold text-accent`}
                    title={student.weightedAverage === null ? EMPTY_VALUE_TITLE : undefined}
                  >
                    {student.weightedAverage === null ? EMPTY_VALUE : formatGrade(student.weightedAverage)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
