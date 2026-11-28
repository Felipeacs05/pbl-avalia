// src/app/student-rooms/[id]/problems/[problemId]/page.tsx
"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ProblemDetailsHeader } from "../../../../../components/features/problem-details/ProblemDetailsHeader";
import { BottomTabBar } from "../../../../../components/features/navigation/BottomTabBar";
import { BarChart3, UserCheck, Users } from "lucide-react";
import { StudentSelfEvaluationModal } from "../../../../../components/features/evaluations/StudentSelfEvaluationModal";
import { StudentPeerEvaluationModal } from "../../../../../components/features/evaluations/StudentPeerEvaluationModal";
import { Toast } from "../../../../../components/ui/Toast";
import { useProblemDetails } from "../../../../../hooks/useProblemDetails";
import { useStudentRoomAccess } from "../../../../../hooks/useStudentRoomAccess";

// Cores alternadas dos cards de sessão
const SESSION_GRADIENTS = [
  "from-primary to-primary-container",
  "from-primary to-primary-container",
  "from-primary to-primary-container",
];

export default function StudentProblemSessionsPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = typeof params?.id === "string" ? params.id : "1";
  const problemId =
    typeof params?.problemId === "string" ? params.problemId : "prob_01";

  // Mesmo problema da tela do professor: título, descrição e sessões vêm dele
  const { room, isCheckingAccess, hasAccess } = useStudentRoomAccess(roomId);
  const { problem, isLoading } = useProblemDetails(problemId);
  const disciplineTag = room
    ? room.semester?.trim()
      ? `${room.code} - ${room.semester.trim()}`
      : room.code
    : problem
      ? problem.semester?.trim()
        ? `${problem.disciplineCode} - ${problem.semester.trim()}`
        : problem.disciplineCode
      : "...";
  const problemTitle = problem?.title ?? (isLoading ? "Carregando problema..." : "Problema não encontrado");
  const problemSubtitle = problem?.description ?? "";
  const sessions = (problem?.sessions ?? []).map((session, index) => ({
    id: session.id,
    dateLabel: session.displayDate,
    statusLabel: session.statusLabel,
    gradient: SESSION_GRADIENTS[index % SESSION_GRADIENTS.length],
  }));

  // Autoavaliação e avaliação por pares abrem como modal, sem trocar de tela
  const [activeModal, setActiveModal] = useState<"self" | "peer" | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleOpenSession = (sessionId: string) => {
    router.push(
      `/student-rooms/${roomId}/problems/${problemId}/sessions/${sessionId}`
    );
  };

  if (!hasAccess) {
    return isCheckingAccess ? (
      <main className="w-full min-h-screen bg-bg flex items-center justify-center lg:pl-[264px]">
        <p className="text-sm text-on-surface-variant">Carregando...</p>
        <BottomTabBar activeTab="student" desktopOnly />
      </main>
    ) : null;
  }

  return (
    <main className="w-full min-h-screen bg-bg font-sans relative flex flex-col lg:pl-[264px]">
      {/* Header responsivo igual ao professor */}
      <ProblemDetailsHeader
        disciplineTag={disciplineTag}
        desktopShell
        onBack={() => router.push(`/student-rooms/${roomId}`)}
        onShare={() => {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href);
          }
        }}
      />

      {/* ===== MOBILE LAYOUT (< md — proporção 9:16) ===== */}
      <div className="flex-1 flex flex-col md:hidden">
        <div className="flex-1 px-5 pt-6 pb-8 overflow-y-auto space-y-6">
          {/* Card do Problema */}
          <div className="bg-surface rounded-2xl shadow-sm border border-outline p-6 w-full">
            <h1 className="text-2xl font-bold text-on-surface leading-tight mb-2">
              {problemTitle}
            </h1>
            <div className="w-full h-px bg-surface-high mb-3" />
            <p className="text-sm text-on-surface-variant leading-relaxed mb-4">
              {problemSubtitle}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setActiveModal("self")}
                className="w-full min-h-11 bg-primary hover:bg-primary-hover active:scale-[0.98] text-on-primary py-2.5 px-3 rounded-xl font-semibold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserCheck size={16} />
                <span>Autoavaliação</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal("peer")}
                className="w-full min-h-11 bg-primary hover:bg-primary-hover active:scale-[0.98] text-on-primary py-2.5 px-3 rounded-xl font-semibold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Users size={16} />
                <span>Avaliação por pares</span>
              </button>
            </div>
          </div>

          {/* Sessões realizadas */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-on-surface tracking-tight">
              Sessões realizadas
            </h2>

            {sessions.length === 0 && !isLoading && (
              <p className="text-sm text-on-surface-variant">Nenhuma sessão realizada ainda.</p>
            )}
            {sessions.map((session) => (
              <button
                key={session.id}
                type="button"
                onClick={() => handleOpenSession(session.id)}
                className={`w-full text-left relative bg-gradient-to-br ${session.gradient} text-white rounded-2xl p-5 shadow-md overflow-hidden transition-all hover:shadow-lg active:scale-[0.98] cursor-pointer group`}
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-8 translate-x-8 group-hover:bg-white/10 transition-colors" />
                <p className="text-4xl font-bold tracking-tight text-center mb-3 drop-shadow-sm">
                  {session.dateLabel}
                </p>
                <div className="w-full h-px bg-white/20 mb-3" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/85 font-medium leading-snug flex-1 mr-2">
                    {session.statusLabel}
                  </span>
                  <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0 group-hover:bg-white/20 transition-colors">
                    <BarChart3 size={18} className="text-white/75" aria-hidden="true" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ===== DESKTOP LAYOUT (>= md — 2 colunas igual ao professor) ===== */}
      <div className="hidden md:flex flex-1 max-w-6xl mx-auto w-full px-6 pt-8 pb-8 gap-8">
        {/* Coluna Esquerda: Card do Problema + Atalhos de Avaliação */}
        <div className="w-1/2 flex flex-col gap-5">
          <div className="bg-surface rounded-2xl shadow-sm border border-outline p-6 w-full">
            <h1 className="text-2xl font-bold text-on-surface leading-tight mb-2">
              {problemTitle}
            </h1>
            <div className="w-full h-px bg-surface-high mb-3" />
            <p className="text-sm text-on-surface-variant leading-relaxed mb-5">
              {problemSubtitle}
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setActiveModal("self")}
                className="w-full bg-primary hover:bg-primary-hover active:scale-[0.98] text-on-primary py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserCheck size={17} />
                <span>Autoavaliação</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModal("peer")}
                className="w-full bg-primary hover:bg-primary-hover active:scale-[0.98] text-on-primary py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Users size={17} />
                <span>Avaliação por pares</span>
              </button>
            </div>
          </div>
        </div>

        {/* Coluna Direita: Sessões realizadas */}
        <div className="w-1/2 overflow-y-auto max-h-[calc(100vh-8rem)] space-y-4">
          <h2 className="text-lg font-bold text-on-surface tracking-tight">
            Sessões realizadas
          </h2>

          {sessions.length === 0 && !isLoading && (
            <p className="text-sm text-on-surface-variant">Nenhuma sessão realizada ainda.</p>
          )}
          {sessions.map((session) => (
            <button
              key={session.id}
              type="button"
              onClick={() => handleOpenSession(session.id)}
              className={`w-full text-left relative bg-gradient-to-br ${session.gradient} text-white rounded-2xl p-5 shadow-md overflow-hidden transition-all hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] cursor-pointer group`}
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-8 translate-x-8 group-hover:bg-white/10 transition-colors" />
              <p className="text-4xl font-bold tracking-tight text-center mb-3 drop-shadow-sm">
                {session.dateLabel}
              </p>
              <div className="w-full h-px bg-white/20 mb-3" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/85 font-medium leading-snug flex-1 mr-2">
                  {session.statusLabel}
                </span>
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0 group-hover:bg-white/20 transition-colors">
                  <BarChart3 size={18} className="text-white/75" aria-hidden="true" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {toastMessage && <Toast message={toastMessage} type="success" onClose={() => setToastMessage(null)} />}

      {activeModal === "self" && (
        <StudentSelfEvaluationModal
          roomId={roomId}
          problemId={problemId}
          onClose={() => setActiveModal(null)}
          onSubmitted={setToastMessage}
        />
      )}
      {activeModal === "peer" && (
        <StudentPeerEvaluationModal
          roomId={roomId}
          problemId={problemId}
          onClose={() => setActiveModal(null)}
          onSubmitted={setToastMessage}
        />
      )}

      <BottomTabBar activeTab="student" desktopOnly />
    </main>
  );
}
