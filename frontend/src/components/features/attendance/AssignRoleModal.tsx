// src/components/features/attendance/AssignRoleModal.tsx

//   campo "Nota extra" (0 a 10), exigido pela US10
//   só alunos presentes ou atrasados podem receber papel
//   papel ocupado mostra o aviso de transferência, mas pode ser alterado
"use client";

import React, { useState } from "react";
import { X, Check, UserCheck, AlertCircle, Info } from "lucide-react";
import type { SessionRole } from "../../../types/sessionRole";
import { SESSION_ROLE_LABELS, SESSION_ROLES } from "../session-roles/sessionRoleOptions";
import { SessionRoleIcon } from "../session-roles/SessionRoleIcon";
import { EXTRA_GRADE_MESSAGE, parseExtraGrade } from "../session-roles/SessionRoleForm";

export interface OccupiedRoleInfo {
  studentId: string;
  studentName: string;
}

interface AssignRoleModalProps {
  isOpen: boolean;
  studentId: string;
  studentName: string;
  currentRole: SessionRole | null;
  currentExtraGrade: number | null;
  /** Quem está com cada papel na sessão. */
  occupiedRoles?: Partial<Record<SessionRole, OccupiedRoleInfo>>;
  /** Regra 1: false quando o aluno não está presente nem atrasado. */
  canReceiveRole: boolean;
  onClose: () => void;
  /** role = null: "Sem papel específico". */
  onSaveRole: (role: SessionRole | null, extraGrade: number | null) => void;
}

const ROLE_DESCRIPTIONS: Record<SessionRole, string> = {
  COORDINATOR: "Conduz os passos do PBL, incentiva a participação e mantém o foco no problema.",
  BOARD_SECRETARY: "Registra no quadro termos, hipóteses e objetivos de aprendizagem.",
  TABLE_SECRETARY: "Controla o tempo das etapas e organiza as anotações.",
};

export function AssignRoleModal({
  isOpen,
  studentId,
  studentName,
  currentRole,
  currentExtraGrade,
  occupiedRoles = {},
  canReceiveRole,
  onClose,
  onSaveRole,
}: AssignRoleModalProps) {
  const [selectedRole, setSelectedRole] = useState<SessionRole | null>(currentRole);
  const [gradeText, setGradeText] = useState(currentExtraGrade != null ? String(currentExtraGrade) : "");
  const [gradeError, setGradeError] = useState<string | null>(null);

  if (!isOpen) return null;

  // Regra 2: o papel escolhido já está com outro aluno -> aviso de transferência (pode confirmar)
  const selectedRoleOccupant =
    selectedRole && occupiedRoles[selectedRole] && occupiedRoles[selectedRole]!.studentId !== studentId
      ? occupiedRoles[selectedRole]!
      : null;

  const handleSave = () => {
    if (selectedRole === null) {
      onSaveRole(null, null);
      onClose();
      return;
    }
    const extraGrade = parseExtraGrade(gradeText);
    if (extraGrade === null) {
      setGradeError(EXTRA_GRADE_MESSAGE);
      return;
    }
    onSaveRole(selectedRole, extraGrade);
    onClose();
  };

  // Nada mudou: o botão de confirmar fica desativado
  const unchanged =
    selectedRole === currentRole &&
    (selectedRole === null || parseExtraGrade(gradeText) === currentExtraGrade);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-role-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="bg-surface w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl p-6 shadow-2xl relative text-on-surface">
        <button
          onClick={onClose}
          type="button"
          aria-label="Fechar modal de papéis"
          className="absolute top-5 right-5 text-on-surface-variant hover:text-on-surface transition-colors p-1 rounded-full hover:bg-surface-high"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-primary-container text-accent flex items-center justify-center shrink-0">
            <SessionRoleIcon role={selectedRole} size={22} />
          </div>
          <div>
            <h2 id="assign-role-title" className="text-xl font-bold text-on-surface leading-tight">
              Papel de {studentName}
            </h2>
            <p className="text-xs text-on-surface-variant font-medium">
              Cada sessão tem apenas um aluno em cada papel.
            </p>
          </div>
        </div>

        {/* aluno ausente só pode ficar sem papel*/}
        {!canReceiveRole && (
          <div role="note" className="mb-4 bg-surface-high border border-outline text-on-surface p-3 rounded-2xl text-xs flex items-start gap-2">
            <Info size={16} className="text-on-surface-variant shrink-0 mt-0.5" />
            <p>
              Só é possível atribuir papel a alunos <strong>presentes</strong> ou <strong>atrasados</strong>. Registre a
              presença de {studentName} primeiro.
            </p>
          </div>
        )}

        <div className="space-y-2.5 mb-4 mt-4">
          {SESSION_ROLES.map((role) => {
            const isSelected = selectedRole === role;
            const occupant = occupiedRoles[role];
            const isOccupiedByOther = occupant && occupant.studentId !== studentId;
            const isOccupiedByCurrent = occupant && occupant.studentId === studentId;

            return (
              <button
                key={role}
                type="button"
                onClick={() => setSelectedRole(role)}
                disabled={!canReceiveRole}
                aria-pressed={isSelected}
                className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-start gap-3 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                  isSelected
                    ? "border-outline-strong bg-primary-container/50 shadow-xs ring-1 ring-accent"
                    : "border-outline hover:border-outline-strong hover:bg-surface-high"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
                    isSelected ? "border-outline-strong bg-primary text-on-primary" : "border-outline-strong"
                  }`}
                >
                  {isSelected && <Check size={12} strokeWidth={3} />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <p className="text-sm font-bold text-on-surface">{SESSION_ROLE_LABELS[role]}</p>
                    {isOccupiedByCurrent ? (
                      <span className="text-[10px] font-semibold bg-primary-container text-on-primary-container px-2.5 py-0.5 rounded-full shrink-0">
                        Papel atual
                      </span>
                    ) : isOccupiedByOther ? (
                      <span className="text-[10px] font-semibold bg-warning-container text-on-warning-container px-2.5 py-0.5 rounded-full truncate max-w-[55%]">
                        Ocupado por {occupant.studentName.split(" ")[0]}
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold bg-success-container text-on-success-container px-2.5 py-0.5 rounded-full shrink-0">
                        Disponível
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{ROLE_DESCRIPTIONS[role]}</p>
                </div>
              </button>
            );
          })}

          {/* Sem papel (Membro comum) */}
          <button
            type="button"
            onClick={() => setSelectedRole(null)}
            aria-pressed={selectedRole === null}
            className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer ${
              selectedRole === null
                ? "border-outline-strong bg-primary-container/30 font-semibold"
                : "border-dashed border-outline-strong text-on-surface-variant hover:bg-surface-high"
            }`}
          >
            <UserCheck size={18} className="text-on-surface-variant shrink-0 ml-1" />
            <span className="flex flex-col">
              <span className="text-sm font-bold text-on-surface">Sem papel específico</span>
              <span className="text-xs font-normal text-on-surface-variant">Participa como membro do grupo.</span>
            </span>
          </button>
        </div>

        {/* Nota extra pelo papel (US10): só aparece quando há papel escolhido */}
        {selectedRole && (
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <label htmlFor="assign-role-extra-grade" className="text-sm font-semibold text-on-surface">
                Nota extra do papel
              </label>
              <p id="assign-role-extra-grade-hint" className="text-xs text-on-surface-variant">
                De 0 a 10, somada à nota da sessão (máximo 10).
              </p>
            </div>
            <input
              id="assign-role-extra-grade"
              type="text"
              inputMode="decimal"
              placeholder="0 a 10"
              value={gradeText}
              onChange={(e) => {
                setGradeText(e.target.value);
                setGradeError(null);
              }}
              aria-invalid={Boolean(gradeError)}
              aria-describedby="assign-role-extra-grade-hint"
              className={`w-24 px-3 py-2 text-center rounded-xl border text-sm font-bold text-on-surface focus:outline-none focus:ring-2 ${
                gradeError ? "border-red-400 focus:ring-red-300" : "border-outline-strong focus:ring-accent"
              }`}
            />
          </div>
        )}
        {gradeError && (
          <p role="alert" className="-mt-2 mb-4 text-xs font-semibold text-danger">
            {gradeError}
          </p>
        )}

        {/* Regra 2: aviso de transferência quando o papel pertence a outro aluno */}
        {selectedRoleOccupant && selectedRole && (
          <div className="mb-4 bg-warning-container border border-warning/40 text-on-warning-container p-3 rounded-2xl text-xs flex items-start gap-2 animate-in fade-in">
            <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
            <p>
              O papel <strong>{SESSION_ROLE_LABELS[selectedRole]}</strong> já está com{" "}
              <strong>{selectedRoleOccupant.studentName}</strong>. Ao confirmar, o papel será transferido para{" "}
              <strong>{studentName}</strong> e {selectedRoleOccupant.studentName} passará a ser Membro.
            </p>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl border border-outline-strong text-on-surface hover:bg-surface-high font-semibold text-sm transition-colors cursor-pointer text-center"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={unchanged}
            className="flex-1 py-3 px-4 rounded-xl bg-primary hover:bg-primary-hover text-on-primary font-semibold text-sm shadow-sm transition-colors cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirmar papel
          </button>
        </div>
      </div>
    </div>
  );
}
