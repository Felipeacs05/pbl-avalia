// src/components/features/reports/ClassReportPanel.tsx
"use client";

import React from "react";
import { useClassReport } from "../../../hooks/useClassReport";
import { ClassReportTable } from "./ClassReportTable";
import { WithdrawnStudentsTable } from "./WithdrawnStudentsTable";
import { ReportExportPanel } from "./ReportExportPanel";

// Relatório final da sala (US20): notas por problema, média ponderada e, à parte, quem saiu da sala.
// A exportação fica aqui para ficar desativada enquanto não há alunos no relatório.
export function ClassReportPanel({ roomId }: { roomId: string }) {
  const { report, isLoading, error } = useClassReport(roomId);
  const canShowReport = !isLoading && !error && report !== null;

  return (
    <section className="w-full flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-on-surface">Relatório final</h1>
        {canShowReport && <p className="text-sm text-on-surface-variant">{report.roomName}</p>}
      </div>

      <ClassReportTable report={report} isLoading={isLoading} error={error} />

      {canShowReport && <WithdrawnStudentsTable problems={report.problems} students={report.withdrawnStudents} />}

      <ReportExportPanel scope={{ type: "class", roomId }} disabled={!canShowReport || report.students.length === 0} />
    </section>
  );
}
