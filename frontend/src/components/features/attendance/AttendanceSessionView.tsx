// src/components/features/attendance/AttendanceSessionView.tsx
"use client";

import React, { useCallback, useMemo, useState } from "react";
import { ArrowLeft, Link2 } from "lucide-react";
import { useRooms } from "../../../hooks/useRooms";
import { useSessionRoster } from "../../../hooks/useSessionRoster";
import { AttendancePanel } from "./AttendancePanel";
import { SessionTitle } from "./SessionTitle";
import { EmptyIllustration } from "../../ui/EmptyIllustration";
import { Toast } from "../../ui/Toast";
import { useSessionRoles } from "../../../hooks/useSessionRoles";
import type { SessionRoster } from "../../../types/session";
import type { SessionRole } from "../../../types/sessionRole";
import type { StudentRoleState } from "./AttendanceStudentRow";
import { toSessionRoleStudent } from "../session-roles/sessionRoleOptions";

interface AttendanceSessionViewProps {
  roomId?: string;
  problemId?: string;
  sessionId: string;
  onBack: () => void;
  onEndSession?: () => void;
}

export function AttendanceSessionView({
  roomId,
  sessionId,
  onBack,
  onEndSession,
}: AttendanceSessionViewProps) {
  const { rooms } = useRooms();
  const { roster, dateLabel, isLoading, error } = useSessionRoster(sessionId);

  const room = roomId ? rooms.find((r) => r.id === roomId) : null;
  const roomCodeTag = room
    ? `Código ${room.code}`
    : "...";

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const clearToast = useCallback(() => setToast(null), []); // função estável: o Toast reinicia o timer se ela mudar

  // Sessão sem alunos: o tutor manda o link de convite da sala
  const handleCopyInvite = async () => {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/app/join/${room.code}`);
      setToast({ type: "success", message: "Link copiado!" });
    } catch {
      setToast({ type: "error", message: "Não foi possível copiar." });
    }
  };

  return (
    <div className="w-full min-h-screen bg-bg text-on-surface flex flex-col justify-between font-sans">
      {toast && <Toast message={toast.message} type={toast.type} onClose={clearToast} />}
      {/* Top Header (modo foco no desktop, sem sidebar) */}
      <header className="w-full bg-surface/90 backdrop-blur-md border-b border-outline sticky top-0 z-40 px-4 sm:px-6 py-3 flex items-center justify-between">
        <button
          onClick={onBack}
          type="button"
          className="min-w-11 min-h-11 w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-high active:scale-95 transition-all text-on-surface cursor-pointer"
          aria-label="Voltar para o problema"
        >
          <ArrowLeft size={22} />
        </button>

        <div className="bg-primary-container text-on-primary-container text-xs sm:text-sm font-semibold px-4 py-1.5 rounded-xl tracking-wide select-none">
          {roomCodeTag}
        </div>

        {/* Botão Encerrar Sessão no topo em desktop (mesmo handler e texto) */}
        <button
          type="button"
          onClick={onEndSession}
          className="hidden lg:inline-flex min-h-11 items-center justify-center bg-primary hover:brightness-110 active:scale-[0.99] text-on-primary px-5 py-2.5 rounded-2xl font-semibold text-sm shadow-sm transition-all cursor-pointer"
        >
          Encerrar sessão
        </button>

        {/* Espaçador para balancear o cabeçalho no mobile */}
        <div className="w-11 lg:hidden" aria-hidden="true" />
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-md md:max-w-3xl lg:max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        <SessionTitle dateLabel={dateLabel} />

        {/* Content State: Loading, Error or Roster */}
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-3 border-accent border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-on-surface-variant animate-pulse font-medium">
              Carregando chamada da sessão...
            </p>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="w-full rounded-2xl border border-danger/40 bg-danger-container p-4 text-center text-sm font-semibold text-on-danger-container"
          >
            {error}
          </div>
        ) : roster && roster.students.length === 0 ? (
          <div className="w-full bg-surface rounded-2xl border border-outline p-8 flex flex-col items-center text-center gap-2">
            <EmptyIllustration variant="session" />
            <p className="text-base font-semibold text-on-surface">Nenhum aluno na sala ainda</p>
            <p className="text-sm text-on-surface-variant max-w-sm">
              Os alunos aparecem aqui depois de entrar na sala{room ? ` com o código ${room.code}` : ""}.
            </p>
            {room && (
              <button
                type="button"
                onClick={handleCopyInvite}
                className="mt-2 min-h-11 inline-flex items-center gap-2 px-5 rounded-full border border-outline-strong text-on-surface font-semibold text-sm hover:bg-surface-high transition-colors cursor-pointer"
              >
                <Link2 size={18} aria-hidden="true" />
                Copiar link de convite
              </button>
            )}
          </div>
        ) : roster ? (
          <div className="w-full flex-1">
            {/* conteúdo com papéis e alternância automática mesa (<=12) / lista (>12) */}
            <SessionContent key={roster.id} roomId={roomId} roster={roster} dateLabel={dateLabel} />
          </div>
        ) : null}

        {/* End Session Button no mobile/tablet */}
        <div className="w-full pt-4 pb-6 mt-auto lg:hidden">
          <button
            type="button"
            onClick={onEndSession}
            className="w-full min-h-11 bg-primary hover:brightness-110 active:scale-[0.99] text-on-primary py-3.5 px-6 rounded-2xl font-semibold text-base shadow-sm transition-all text-center cursor-pointer"
          >
            Encerrar sessão
          </button>
        </div>
      </main>
    </div>
  );
}

/** Chamada + papéis (US10). Fica separado com key = sessão porque os hooks só leem os alunos na montagem. */
function SessionContent({ roomId, roster, dateLabel }: { roomId?: string; roster: SessionRoster; dateLabel: string }) {
  const initialRoleStudents = useMemo(() => roster.students.map(toSessionRoleStudent), [roster]);
  const { students: roleRows, error: roleError, assignRole, removeRole, clearError } = useSessionRoles(
    roster.id,
    initialRoleStudents,
  );

  const roles = useMemo(() => {
    const map: Record<string, StudentRoleState> = {};
    roleRows.forEach((r) => {
      map[r.id] = { role: r.role, extraGrade: r.extraGrade, isSaving: r.isSaving };
    });
    return map;
  }, [roleRows]);

  const handleSaveRole = (studentId: string, role: SessionRole | null, extraGrade: number | null) => {
    if (role) void assignRole(studentId, role, extraGrade ?? 0);
    else void removeRole(studentId);
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Recusa do backend ao salvar papel (ex.: 403 não é o tutor) */}
      {roleError && (
        <div
          role="alert"
          className="w-full rounded-2xl border border-danger/40 bg-danger-container px-4 py-3 text-sm font-semibold text-on-danger-container flex items-start justify-between gap-3"
        >
          <span>{roleError}</span>
          <button type="button" onClick={clearError} className="text-xs font-bold underline shrink-0 cursor-pointer">
            Fechar
          </button>
        </div>
      )}
      <AttendancePanel
        roomId={roomId}
        sessionId={roster.id}
        students={roster.students}
        roles={roles}
        onSaveRole={handleSaveRole}
        layoutMode="auto"
        dateLabel={dateLabel}
      />
    </div>
  );
}
