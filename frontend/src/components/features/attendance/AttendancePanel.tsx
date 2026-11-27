// src/components/features/attendance/AttendancePanel.tsx
"use client";

import React, { useState } from "react";
import { useAttendance } from "../../../hooks/useAttendance";
import type { SessionStudent } from "../../../types/attendance";
import { AttendanceList } from "./AttendanceList";
import { AttendanceTableView } from "./AttendanceTableView";
import type { SessionRole } from "../../../types/sessionRole";
import type { StudentRoleState } from "./AttendanceStudentRow";

export const TABLE_VIEW_MAX_STUDENTS = 12;

interface AttendancePanelProps {
  roomId?: string;
  sessionId: string;
  /** Alunos iniciais da sessão: só são lidos na montagem (use `key` para recarregar). */
  students: SessionStudent[];
  roles?: Record<string, StudentRoleState>;
  onSaveRole?: (studentId: string, role: SessionRole | null, extraGrade: number | null) => void;
  /** "auto" alterna automaticamente entre mesa (<= 12) e lista (> 12); "list" preserva a lista direta. */
  layoutMode?: "list" | "auto";
  dateLabel?: string;
}

export function AttendancePanel({
  roomId,
  sessionId,
  students,
  roles,
  onSaveRole,
  layoutMode = "list",
  dateLabel,
}: AttendancePanelProps) {
  const { students: rows, error, changeStatus, updateTags } = useAttendance(
    sessionId,
    students,
  );
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    students[0]?.id ?? null,
  );

  const useTableView =
    layoutMode === "auto" && rows.length > 0 && rows.length <= TABLE_VIEW_MAX_STUDENTS;

  if (useTableView) {
    return (
      <AttendanceTableView
        roomId={roomId}
        students={rows}
        dateLabel={dateLabel}
        error={error}
        roles={roles}
        selectedStudentId={selectedStudentId}
        onSelectStudent={setSelectedStudentId}
        onChangeStatus={changeStatus}
        onSaveRole={onSaveRole}
        onUpdateTags={updateTags}
      />
    );
  }

  return (
    <div className="w-full flex flex-col gap-3">
      {layoutMode === "auto" && rows.length > TABLE_VIEW_MAX_STUDENTS && (
        <p
          role="status"
          className="text-xs sm:text-sm font-medium text-on-surface-variant bg-surface border border-outline rounded-xl px-4 py-2 text-center"
        >
          Mais de 12 alunos: exibindo em lista
        </p>
      )}
      <AttendanceList
        roomId={roomId}
        students={rows}
        error={error}
        roles={roles}
        onChangeStatus={changeStatus}
        onSaveRole={onSaveRole}
        onUpdateTags={updateTags}
      />
    </div>
  );
}
