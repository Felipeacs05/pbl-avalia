// src/components/features/reports/ReportExportPanel.tsx
"use client";

import React from "react";
import { CheckCircle2, Download } from "lucide-react";
import { useReportExport } from "../../../hooks/useReportExport";
import type { ReportScope } from "../../../types/reportExport";
import { ReportExportActions } from "./ReportExportActions";

export interface ReportExportPanelProps {
  scope: ReportScope;
  title?: string;
  description?: string;
  className?: string;
  desktopSidebar?: boolean;
}

function getDefaultScopeHeading(scope: ReportScope): {
  title: string;
  description: string;
} {
  switch (scope.type) {
    case "class":
      return {
        title: "Exportar Relatório Final da Turma",
        description:
          "Baixe o consolidado de notas por problema e a média ponderada geral da disciplina em PDF ou Planilha.",
      };
    case "problem":
      return {
        title: "Exportar Relatório Parcial do Problema",
        description:
          "Baixe o desempenho compilado dos alunos neste problema em PDF ou Planilha.",
      };
    case "session":
      return {
        title: "Exportar Relatório da Sessão",
        description:
          "Baixe a lista de presença, funções e notas desta sessão em PDF ou Planilha.",
      };
  }
}

export function ReportExportPanel({
  scope,
  title,
  description,
  className = "",
  desktopSidebar = false,
}: ReportExportPanelProps) {
  const { isGenerating, error, isSuccess, exportReport } =
    useReportExport(scope);
  const defaults = getDefaultScopeHeading(scope);

  return (
    <section
      aria-label={title ?? defaults.title}
      className={`w-full bg-surface border border-outline rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col gap-4 ${
        desktopSidebar ? "lg:rounded-[20px] lg:p-5 lg:gap-3.5" : ""
      } ${className}`}
    >
      <div
        className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
          desktopSidebar ? "lg:flex-col lg:items-start" : ""
        }`}
      >
        <div
          className={`flex items-start sm:items-center gap-3.5 ${
            desktopSidebar ? "lg:items-start lg:gap-3.5" : ""
          }`}
        >
          <div
            aria-hidden="true"
            className={`w-11 h-11 rounded-2xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 ${
              desktopSidebar ? "lg:w-12 lg:h-12 lg:rounded-[14px]" : ""
            }`}
          >
            <Download size={20} aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <h2
              className={`text-base sm:text-lg font-bold text-on-surface leading-snug ${
                desktopSidebar ? "lg:text-base" : ""
              }`}
            >
              {title ?? defaults.title}
            </h2>
            <p
              className={`text-xs sm:text-sm text-on-surface-variant mt-0.5 leading-relaxed ${
                desktopSidebar ? "lg:text-sm lg:mt-1" : ""
              }`}
            >
              {description ?? defaults.description}
            </p>
          </div>
        </div>

        {isSuccess && !isGenerating && !error && (
          <div className="inline-flex items-center gap-1.5 bg-success-container border border-success/40 text-on-success-container px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 self-start sm:self-center">
            <CheckCircle2 size={15} aria-hidden="true" className="shrink-0" />
            <span>Relatório extraído com sucesso</span>
          </div>
        )}
      </div>

      <ReportExportActions
        onExport={exportReport}
        isGenerating={isGenerating}
        error={error}
        variant="panel"
        desktopSidebar={desktopSidebar}
      />
    </section>
  );
}
