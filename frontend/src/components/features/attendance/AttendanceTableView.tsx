// src/components/features/attendance/AttendanceTableView.tsx
"use client";

import React, { useMemo, useState } from "react";
import { ClipboardCheck, Tags } from "lucide-react";
import { Avatar } from "../../ui/Avatar";
import type { AttendanceRow, AttendanceStatus } from "../../../types/attendance";
import type { SessionRole } from "../../../types/sessionRole";
import { formatRecordedTime, type StudentRoleState } from "./AttendanceStudentRow";
import { AssignRoleModal, type OccupiedRoleInfo } from "./AssignRoleModal";
import { AttendanceStatusModal } from "./AttendanceStatusModal";
import { StudentTagsModal } from "./StudentTagsModal";
import { ATTENDANCE_STATUS_OPTIONS, PRESENT_LIKE_STATUSES } from "./attendanceStatusOptions";
import { SessionRoleIcon } from "../session-roles/SessionRoleIcon";
import { SESSION_ROLE_LABELS } from "../session-roles/sessionRoleOptions";

export interface AttendanceTableViewProps {
  roomId?: string;
  students: AttendanceRow[];
  dateLabel?: string;
  error: string | null;
  roles?: Record<string, StudentRoleState>;
  selectedStudentId: string | null;
  onSelectStudent: (studentId: string) => void;
  onChangeStatus: (studentId: string, status: AttendanceStatus) => Promise<void>;
  onSaveRole?: (studentId: string, role: SessionRole | null, extraGrade: number | null) => void;
  onUpdateTags?: (studentId: string, tags: string[]) => void;
}

const ROLE_SHORT_LABELS: Record<SessionRole, string> = {
  COORDINATOR: "Coordenador",
  BOARD_SECRETARY: "Sec. Quadro",
  TABLE_SECRETARY: "Sec. Mesa",
};

/**
 * Visualização em mesa redonda para sessões tutoriais com até 12 alunos.
 * Reaproveita 100% dos dados, modais e handlers da visualização em lista.
 */
export function AttendanceTableView({
  roomId,
  students,
  dateLabel,
  error,
  roles = {},
  selectedStudentId,
  onSelectStudent,
  onChangeStatus,
  onSaveRole,
  onUpdateTags,
}: AttendanceTableViewProps) {
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isTagsModalOpen, setIsTagsModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  const occupiedRoles = useMemo(() => {
    const map: Partial<Record<SessionRole, OccupiedRoleInfo>> = {};
    students.forEach((s) => {
      const role = roles[s.id]?.role;
      if (role) map[role] = { studentId: s.id, studentName: s.name };
    });
    return map;
  }, [students, roles]);

  const activeIndex = useMemo(() => {
    if (students.length === 0) return -1;
    const found = students.findIndex((s) => s.id === selectedStudentId);
    return found >= 0 ? found : 0;
  }, [students, selectedStudentId]);

  const selectedStudent = activeIndex >= 0 ? students[activeIndex] : null;
  const selectedRoleState = selectedStudent ? roles[selectedStudent.id] : undefined;
  const selectedRole = selectedRoleState?.role ?? null;
  const selectedIsPresentLike =
    selectedStudent?.status != null && PRESENT_LIKE_STATUSES.includes(selectedStudent.status);
  const selectedStatusOption = selectedStudent
    ? ATTENDANCE_STATUS_OPTIONS.find((o) => o.status === selectedStudent.status)
    : undefined;
  const selectedCanOpenRoleModal = selectedIsPresentLike || selectedRole !== null;
  const selectedTags = selectedStudent?.tags ?? [];
  const presentCount = students.filter(
    (s) => s.status !== null && PRESENT_LIKE_STATUSES.includes(s.status),
  ).length;

  const handleChairKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (students.length === 0) return;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = (index + 1) % students.length;
      onSelectStudent(students[next].id);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (index - 1 + students.length) % students.length;
      onSelectStudent(students[prev].id);
    }
  };

  if (students.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-on-surface-variant">
        Nenhum aluno nesta sessão.
      </p>
    );
  }

  const isDense = students.length >= 10;
  const innerRadius = isDense ? 21 : 24;
  const ringRadius = isDense ? 47.5 : 46;
  const chairRadiusPct = isDense ? 37.5 : 35.5;

  return (
    <div
      data-testid="session-table-view"
      className="w-full flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_360px] gap-5 lg:gap-8 items-center lg:items-start transition-opacity duration-200 motion-reduce:transition-none"
    >
      {error && (
        <div
          role="alert"
          className="w-full lg:col-span-2 rounded-2xl border border-danger/40 bg-danger-container px-4 py-3 text-sm font-semibold text-on-danger-container"
        >
          {error}
        </div>
      )}

      {/* Palco quadrado escalável da mesa redonda */}
      <div className="w-full flex flex-col items-center">
        <p className="text-xs sm:text-sm text-on-surface-variant mb-3 select-none">
          Toque no lugar de um aluno para registrar presença, papel e marcações.
        </p>

        <div className="relative w-full max-w-[358px] sm:max-w-[540px] lg:max-w-[660px] aspect-square mx-auto">
          {/* Anel externo sutil + mesa central com dois anéis concêntricos */}
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <circle
              cx="50"
              cy="50"
              r={ringRadius}
              fill="none"
              stroke="var(--avalia-outline)"
              strokeWidth="0.6"
            />
            <circle
              cx="50"
              cy="50"
              r={innerRadius}
              fill="var(--avalia-surface-high)"
              stroke="var(--avalia-outline-strong)"
              strokeWidth="0.6"
            />
            <circle
              cx="50"
              cy="50"
              r={Math.round(innerRadius * 0.63)}
              fill="none"
              stroke="var(--avalia-outline)"
              strokeWidth="0.45"
            />
            {students.map((student, index) => {
              const angleDeg = -90 + (index * 360) / students.length;
              const halfSpan = isDense ? 11.5 : 16;
              const startRad = ((angleDeg - halfSpan) * Math.PI) / 180;
              const endRad = ((angleDeg + halfSpan) * Math.PI) / 180;
              const x1 = 50 + ringRadius * Math.cos(startRad);
              const y1 = 50 + ringRadius * Math.sin(startRad);
              const x2 = 50 + ringRadius * Math.cos(endRad);
              const y2 = 50 + ringRadius * Math.sin(endRad);
              const isSelected = selectedStudent?.id === student.id;
              return (
                <path
                  key={student.id}
                  d={`M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${ringRadius} ${ringRadius} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`}
                  fill="none"
                  stroke={isSelected ? "var(--avalia-accent)" : "var(--avalia-outline-strong)"}
                  strokeWidth={isSelected ? "1.4" : "0.9"}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Centro da mesa */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-6">
            {dateLabel && (
              <span className="text-base sm:text-2xl lg:text-3xl font-bold text-on-surface tracking-tight">
                {dateLabel}
              </span>
            )}
            <span className="text-xs sm:text-sm text-on-surface-variant font-medium mt-0.5">
              {presentCount} {presentCount === 1 ? "aluno presente" : "alunos presentes"}
            </span>
          </div>

          {/* Cadeiras ao redor da mesa */}
          {students.map((student, index) => {
            const angleDeg = -90 + (index * 360) / students.length;
            const angleRad = (angleDeg * Math.PI) / 180;
            const leftPct = 50 + chairRadiusPct * Math.cos(angleRad);
            const topPct = 50 + chairRadiusPct * Math.sin(angleRad);

            const isSelected = selectedStudent?.id === student.id;
            const isPresentLike =
              student.status !== null && PRESENT_LIKE_STATUSES.includes(student.status);
            const role = roles[student.id]?.role ?? null;
            const statusOption = ATTENDANCE_STATUS_OPTIONS.find((o) => o.status === student.status);
            const statusText = statusOption?.label ?? "presença não registrada";
            const firstName = student.name.split(" ")[0];
            const tagCount = student.tags?.length ?? 0;

            return (
              <button
                key={student.id}
                type="button"
                onClick={() => onSelectStudent(student.id)}
                onKeyDown={(e) => handleChairKeyDown(e, index)}
                aria-pressed={isSelected}
                aria-label={`Lugar ${index + 1}, ${student.name}, ${statusText}`}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                  isDense
                    ? "w-[48px] min-h-[48px] sm:w-[76px] sm:min-h-[76px] lg:w-[92px] lg:min-h-[92px] rounded-2xl sm:rounded-3xl p-1 sm:p-2"
                    : "w-[58px] min-h-[58px] sm:w-[82px] sm:min-h-[82px] lg:w-[96px] lg:min-h-[96px] rounded-2xl sm:rounded-3xl p-1.5 sm:p-2"
                } flex flex-col items-center justify-center gap-1 border-2 transition-all duration-150 motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isSelected
                    ? "bg-primary-container border-accent shadow-lg scale-105 z-20"
                    : "bg-surface border-outline-strong/70 hover:border-accent/70 z-10"
                } ${!isPresentLike && student.status !== null ? "opacity-60" : ""}`}
              >
                <div className="relative">
                  <Avatar
                    src={student.avatarUrl}
                    name={student.name}
                    sizeClassName={isDense ? "w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11" : "w-9 h-9 sm:w-11 sm:h-11"}
                    dimmed={!isPresentLike && student.status !== null}
                  />
                  {role && (
                    <span
                      title={SESSION_ROLE_LABELS[role]}
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-accent text-on-accent flex items-center justify-center shadow-sm"
                    >
                      <SessionRoleIcon role={role} size={11} />
                    </span>
                  )}
                  {tagCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-primary text-on-primary text-[10px] font-bold flex items-center justify-center"
                    >
                      {tagCount}
                    </span>
                  )}
                </div>

                <span className="hidden sm:block w-full truncate text-center text-xs font-semibold text-on-surface leading-tight">
                  {firstName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Painel do aluno selecionado (mobile-first compacto abaixo da mesa; desktop coluna direita) */}
      {selectedStudent && (
        <aside
          aria-label="Aluno selecionado na sessão"
          className="w-full max-w-md lg:max-w-none bg-surface border border-outline rounded-3xl p-4 sm:p-5 flex flex-col gap-3.5 shadow-sm"
        >
          <div className="flex items-center gap-3.5">
            <Avatar
              src={selectedStudent.avatarUrl}
              name={selectedStudent.name}
              sizeClassName="w-12 h-12"
              dimmed={!selectedIsPresentLike && selectedStudent.status !== null}
            />
            <div className="min-w-0 flex-1">
              <p className="text-base sm:text-lg font-bold text-on-surface leading-snug truncate">
                {selectedStudent.name}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-xs text-on-surface-variant">
                <span>Lugar {activeIndex + 1}</span>
                <span>·</span>
                <span className="font-semibold text-on-primary-container bg-primary-container px-2 py-0.5 rounded-xl">
                  {selectedRole ? ROLE_SHORT_LABELS[selectedRole] : "Membro"}
                </span>
                {selectedStatusOption && (
                  <span className="font-semibold text-on-surface">
                    {selectedStatusOption.label}
                    {selectedStudent.recordedAt ? ` ${formatRecordedTime(selectedStudent.recordedAt)}` : null}
                  </span>
                )}
              </div>
            </div>
          </div>

          {selectedTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selectedTags.map((tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  className="bg-surface-high border border-outline text-on-surface-variant text-xs font-medium px-2.5 py-1 rounded-xl"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Mesmas 3 ações e handlers da lista — layout mobile-first sem rolagem excessiva */}
          <div
            role="group"
            aria-label="Ações do aluno selecionado"
            className="grid grid-cols-2 lg:grid-cols-1 gap-2 pt-2 border-t border-outline"
          >
            <button
              type="button"
              onClick={() => setIsStatusModalOpen(true)}
              aria-label={`Presença de ${selectedStudent.name}: ${selectedStatusOption?.label ?? "não registrada"}`}
              aria-haspopup="dialog"
              className="col-span-2 lg:col-span-1 min-h-11 px-4 py-2.5 rounded-2xl bg-primary-container hover:brightness-110 text-on-primary-container font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {selectedStatusOption ? (
                selectedStatusOption.icon
              ) : (
                <ClipboardCheck size={18} aria-hidden="true" />
              )}
              <span>{selectedStatusOption?.label ?? "Registrar presença"}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsRoleModalOpen(true)}
              disabled={!selectedCanOpenRoleModal}
              aria-label={`Papel de ${selectedStudent.name}`}
              aria-pressed={isRoleModalOpen}
              className="min-h-11 px-3 py-2.5 rounded-2xl bg-surface-high border border-outline-strong hover:border-accent text-on-surface font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <SessionRoleIcon role={selectedRole} size={17} />
              <span className="truncate">{selectedRole ? ROLE_SHORT_LABELS[selectedRole] : "Definir papel"}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsTagsModalOpen(true)}
              aria-label={`Tags de ${selectedStudent.name}`}
              aria-pressed={isTagsModalOpen}
              className="min-h-11 px-3 py-2.5 rounded-2xl bg-surface-high border border-outline-strong hover:border-accent text-on-surface font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Tags size={17} aria-hidden="true" />
              <span>Tags ({selectedTags.length})</span>
            </button>
          </div>
        </aside>
      )}

      {/* Mesmos modais existentes */}
      {selectedStudent && isRoleModalOpen && (
        <AssignRoleModal
          isOpen
          studentId={selectedStudent.id}
          studentName={selectedStudent.name}
          currentRole={selectedRole}
          currentExtraGrade={selectedRoleState?.extraGrade ?? null}
          occupiedRoles={occupiedRoles}
          canReceiveRole={selectedIsPresentLike}
          onClose={() => setIsRoleModalOpen(false)}
          onSaveRole={(newRole, extraGrade) =>
            onSaveRole?.(selectedStudent.id, newRole, extraGrade)
          }
        />
      )}

      {selectedStudent && isStatusModalOpen && (
        <AttendanceStatusModal
          isOpen
          studentName={selectedStudent.name}
          currentStatus={selectedStudent.status}
          onClose={() => setIsStatusModalOpen(false)}
          onConfirm={(status) => void onChangeStatus(selectedStudent.id, status)}
        />
      )}

      {selectedStudent && (
        <StudentTagsModal
          isOpen={isTagsModalOpen}
          roomId={roomId}
          studentName={selectedStudent.name}
          initialTags={selectedTags}
          onClose={() => setIsTagsModalOpen(false)}
          onSaveTags={(newTags) => onUpdateTags?.(selectedStudent.id, newTags)}
        />
      )}
    </div>
  );
}
