// src/components/features/attendance/AttendanceStatusModal.tsx

"use client";

import React, { useState } from "react";
import { X, Check, ClipboardCheck } from "lucide-react";
import type { AttendanceStatus } from "../../../types/attendance";
import { ATTENDANCE_STATUS_OPTIONS } from "./attendanceStatusOptions";

interface AttendanceStatusModalProps {
  isOpen: boolean;
  studentName: string;
  currentStatus: AttendanceStatus | null;
  onClose: () => void;
  onConfirm: (status: AttendanceStatus) => void;
}

const STATUS_DESCRIPTIONS: Record<AttendanceStatus, string> = {
  PRESENT: "Chegou no horário e participa da sessão.",
  LATE: "Chegou depois do início, mas participa da sessão.",
  ABSENT: "Não compareceu à sessão.",
  JUSTIFIED_ABSENCE: "Não compareceu, mas apresentou justificativa.",
};

// Presente primeiro: é a opção mais usada na chamada
const OPTIONS_IN_ORDER = [...ATTENDANCE_STATUS_OPTIONS].reverse();

export function AttendanceStatusModal({
  isOpen,
  studentName,
  currentStatus,
  onClose,
  onConfirm,
}: AttendanceStatusModalProps) {
  const [selected, setSelected] = useState<AttendanceStatus | null>(currentStatus);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!selected) return;
    onConfirm(selected);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="attendance-status-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="bg-surface border border-outline w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl p-6 shadow-2xl relative text-on-surface">
        <button
          onClick={onClose}
          type="button"
          aria-label="Fechar modal de presença"
          className="absolute top-4 right-4 min-w-11 min-h-11 w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors rounded-full hover:bg-surface-high cursor-pointer"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-primary-container text-accent flex items-center justify-center shrink-0">
            <ClipboardCheck size={22} />
          </div>
          <div>
            <h2 id="attendance-status-title" className="text-xl font-bold text-on-surface leading-tight">
              Presença
            </h2>
            <p className="text-xs text-on-surface-variant font-medium">
              Registrar presença de <strong className="text-on-surface">{studentName}</strong>
            </p>
          </div>
        </div>

        <p className="text-xs text-on-surface-variant mb-4 mt-2">
          Selecione a situação do aluno nesta sessão. Só alunos presentes ou atrasados podem receber papel.
        </p>

        <div className="space-y-2.5 mb-5">
          {OPTIONS_IN_ORDER.map(({ status, label, icon }) => {
            const isSelected = selected === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setSelected(status)}
                aria-label={label}
                aria-pressed={isSelected}
                className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-center gap-3 cursor-pointer ${
                  isSelected
                    ? "border-outline-strong bg-primary-container/50 shadow-xs ring-1 ring-accent"
                    : "border-outline hover:border-outline-strong hover:bg-surface-high"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                    isSelected ? "bg-primary text-on-primary" : "bg-surface-high text-on-surface-variant"
                  }`}
                >
                  {icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-on-surface">{label}</p>
                    {status === currentStatus && (
                      <span className="text-[10px] font-semibold bg-primary-container text-on-primary-container px-2.5 py-0.5 rounded-lg">
                        Atual
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{STATUS_DESCRIPTIONS[status]}</p>
                </div>
                {isSelected && <Check size={18} className="text-accent shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-11 py-3 px-4 rounded-xl border border-outline-strong text-on-surface hover:bg-surface-high font-semibold text-sm transition-colors cursor-pointer text-center"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!selected || selected === currentStatus}
            className="flex-1 min-h-11 py-3 px-4 rounded-xl bg-primary hover:bg-primary-hover-hover text-on-primary font-semibold text-sm shadow-sm transition-colors cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}
