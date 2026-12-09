// src/components/features/reports/ReportExportActions.tsx
"use client";

import React from "react";
import { FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import type { ExportFormat } from "../../../types/reportExport";

export interface ReportExportActionsProps {
  onExport: (format: ExportFormat) => void | Promise<unknown>;
  isGenerating: boolean;
  error: string | null;
  variant?: "panel" | "modal";
  desktopSidebar?: boolean;
  disabled?: boolean; // true: nada para exportar ainda (ex.: relatório final sem alunos)
}

export function ReportExportActions({
  onExport,
  isGenerating,
  error,
  variant = "panel",
  desktopSidebar = false,
  disabled = false,
}: ReportExportActionsProps) {
  const handleSelectFormat = (format: ExportFormat) => {
    if (isGenerating || disabled) return;
    void onExport(format);
  };

  const isModal = variant === "modal";

  return (
    <div className="w-full flex flex-col gap-3">
      {error && (
        <div
          role="alert"
          className="w-full rounded-xl bg-danger-container border border-danger/40 px-4 py-3 text-xs sm:text-sm font-semibold text-on-danger-container text-center"
        >
          {error}
        </div>
      )}

      {isGenerating && (
        <div
          role="status"
          aria-live="polite"
          className="w-full rounded-xl bg-primary-container border border-outline px-4 py-3 text-xs sm:text-sm font-semibold text-on-primary-container flex items-center justify-center gap-2.5"
        >
          <Loader2
            size={18}
            aria-hidden="true"
            className="animate-spin shrink-0"
          />
          <span>Gerando documento, por favor aguarde...</span>
        </div>
      )}

      <div
        className={`grid grid-cols-1 sm:grid-cols-2 gap-3 w-full ${
          desktopSidebar ? "lg:grid-cols-1 lg:gap-3" : ""
        }`}
      >
        <button
          type="button"
          disabled={isGenerating || disabled}
          onClick={() => handleSelectFormat("PDF")}
          className={
            isModal
              ? "w-full min-h-[46px] bg-primary hover:bg-primary-hover text-on-primary py-3 px-4 rounded-xl font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              : `w-full min-h-[46px] bg-primary-container hover:bg-primary text-on-primary-container hover:text-on-primary border border-outline-strong py-3 px-4 rounded-xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  desktopSidebar
                    ? "lg:h-12 lg:min-h-12 lg:py-0 lg:px-6 lg:rounded-full lg:text-[15px] lg:border-0 lg:shadow-none lg:hover:bg-primary-container lg:hover:text-on-primary-container lg:hover:brightness-110"
                    : ""
                }`
          }
        >
          <FileText
            size={18}
            aria-hidden="true"
            className={`shrink-0 ${desktopSidebar ? "lg:hidden" : ""}`}
          />
          <span>Exportar em PDF</span>
        </button>

        <button
          type="button"
          disabled={isGenerating || disabled}
          onClick={() => handleSelectFormat("XLSX")}
          className={`w-full min-h-[46px] bg-surface-high hover:bg-primary-container text-on-surface hover:text-on-primary-container border border-outline-strong py-3 px-4 rounded-xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            desktopSidebar
              ? "lg:h-12 lg:min-h-12 lg:py-0 lg:px-6 lg:rounded-full lg:bg-primary-container lg:text-on-primary-container lg:text-[15px] lg:border-0 lg:shadow-none lg:hover:brightness-110"
              : ""
          }`}
        >
          <FileSpreadsheet
            size={18}
            aria-hidden="true"
            className={`shrink-0 ${desktopSidebar ? "lg:hidden" : ""}`}
          />
          <span>Exportar planilha (Excel)</span>
        </button>
      </div>
    </div>
  );
}
