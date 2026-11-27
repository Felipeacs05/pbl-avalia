// src/app/student-rooms/[id]/page.tsx
"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ProblemDetailsHeader } from "../../../components/features/problem-details/ProblemDetailsHeader";
import { LeaveRoomModal } from "../../../components/features/rooms-student/LeaveRoomModal";
import { ChevronRight, LogOut } from "lucide-react";
import { useDisciplines } from "../../../hooks/useDiscipline";
import { useLeaveRoom } from "../../../hooks/useLeaveRoom";
import { useStudentRoomAccess } from "../../../hooks/useStudentRoomAccess";

// Cores alternadas dos cards de problema
const PROBLEM_GRADIENTS = ["from-primary to-primary-container", "from-primary to-primary-container"];

export default function StudentRoomDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = typeof params?.id === "string" ? params.id : "1";

  // Mesmos dados da tela do professor: o que ele criar, editar ou excluir aparece aqui
  const { room, isCheckingAccess, hasAccess } = useStudentRoomAccess(roomId);
  const { leaveRoom, isLeaving, error: leaveError, clearError } = useLeaveRoom(roomId);
  const { disciplines, isLoading } = useDisciplines(roomId);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);

  const openLeaveModal = () => {
    clearError();
    setIsLeaveModalOpen(true);
  };

  const closeLeaveModal = () => {
    if (!isLeaving) {
      clearError();
      setIsLeaveModalOpen(false);
    }
  };

  const disciplineTag = room ? `${room.code} - ${room.semester ?? ""}` : "...";
  const problems = disciplines.flatMap((discipline) =>
    discipline.problems.map((problem) => ({ ...problem, disciplineName: discipline.name }))
  );
  const emptyMessage = isLoading ? "Carregando problemas..." : "Nenhum problema cadastrado nesta sala.";

  const handleOpenProblem = (problemId: string) => {
    router.push(`/student-rooms/${roomId}/problems/${problemId}`);
  };

  if (!hasAccess) {
    return isCheckingAccess ? (
      <main className="w-full min-h-screen bg-bg flex items-center justify-center">
        <p className="text-sm text-gray-500">Carregando sala...</p>
      </main>
    ) : null;
  }

  return (
    <main className="w-full min-h-screen bg-bg font-sans relative flex flex-col">
      {/* Header responsivo igual ao fluxo do professor */}
      <ProblemDetailsHeader
        disciplineTag={disciplineTag}
        onBack={() => router.push("/student-rooms")}
        onShare={() => {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href);
          }
        }}
      />

      {/* ===== MOBILE LAYOUT (< md — proporção 9:16) ===== */}
      <div className="flex-1 flex flex-col justify-between md:hidden">
        <div className="flex-1 px-5 pt-6 pb-6 overflow-y-auto space-y-6">
          {/* Card da Disciplina */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 w-full">
            <h1 className="text-2xl font-bold text-gray-900 leading-tight mb-2">
              {room?.name ?? "Sala"}
            </h1>
            <div className="w-full h-px bg-gray-200 mb-3" />
            <p className="text-sm text-gray-500 leading-relaxed">
              {disciplines.map((d) => d.name).join(" · ") || "Disciplinas da sala"}
            </p>
          </div>

          {/* Lista de Problemas */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Problemas
            </h2>

            {problems.length === 0 && <p className="text-sm text-gray-400">{emptyMessage}</p>}
            {problems.map((problem, index) => (
              <button
                key={problem.id}
                type="button"
                onClick={() => handleOpenProblem(problem.id)}
                className={`w-full text-left relative bg-gradient-to-br ${PROBLEM_GRADIENTS[index % PROBLEM_GRADIENTS.length]} text-white rounded-2xl p-5 shadow-md overflow-hidden transition-all hover:shadow-lg active:scale-[0.98] cursor-pointer group`}
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-8 translate-x-8 group-hover:bg-white/10 transition-colors" />
                <p className="text-2xl font-bold tracking-tight text-center mb-3 drop-shadow-sm">
                  {problem.title}
                </p>
                <div className="w-full h-px bg-white/20 mb-3" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/90 font-medium leading-snug flex-1 mr-2">
                    {problem.description} — {problem.disciplineName}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 group-hover:bg-white/20 transition-colors">
                    <ChevronRight size={18} className="text-white/80" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Footer fixo no mobile */}
        <div className="sticky bottom-0 bg-bg border-t border-gray-200/60 px-5 py-4">
          <button
            type="button"
            onClick={openLeaveModal}
            className="w-full bg-danger-container hover:bg-danger-container active:scale-[0.99] text-white py-3.5 px-6 rounded-2xl font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut size={17} />
            <span>Sair da Sala</span>
          </button>
        </div>
      </div>

      {/* ===== DESKTOP LAYOUT (>= md — 2 colunas igual ao professor) ===== */}
      <div className="hidden md:flex flex-1 max-w-6xl mx-auto w-full px-6 pt-8 pb-8 gap-8">
        {/* Coluna Esquerda: Detalhes da Disciplina + Sair da Sala */}
        <div className="w-1/2 flex flex-col gap-5">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 w-full">
            <h1 className="text-2xl font-bold text-gray-900 leading-tight mb-2">
              {room?.name ?? "Sala"}
            </h1>
            <div className="w-full h-px bg-gray-200 mb-3" />
            <p className="text-sm text-gray-500 leading-relaxed">
              {disciplines.map((d) => d.name).join(" · ") || "Disciplinas da sala"}
            </p>
          </div>

          <button
            type="button"
            onClick={openLeaveModal}
            className="w-full bg-danger-container hover:bg-danger-container active:scale-[0.99] text-white py-3.5 px-6 rounded-2xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut size={17} />
            <span>Sair da Sala</span>
          </button>
        </div>

        {/* Coluna Direita: Problemas */}
        <div className="w-1/2 overflow-y-auto overflow-x-hidden max-h-[calc(100vh-8rem)] space-y-4 px-2 py-1 [scrollbar-gutter:stable]">
          <h2 className="text-lg font-bold text-gray-900 tracking-tight">
            Problemas
          </h2>

          {problems.length === 0 && <p className="text-sm text-gray-400">{emptyMessage}</p>}
          {problems.map((problem, index) => (
            <button
              key={problem.id}
              type="button"
              onClick={() => handleOpenProblem(problem.id)}
              className={`w-full text-left relative bg-gradient-to-br ${PROBLEM_GRADIENTS[index % PROBLEM_GRADIENTS.length]} text-white rounded-2xl p-5 shadow-md overflow-hidden transition-all hover:shadow-lg hover:brightness-105 active:scale-[0.99] cursor-pointer group`}
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-8 translate-x-8 group-hover:bg-white/10 transition-colors" />
              <p className="text-3xl font-bold tracking-tight text-center mb-3 drop-shadow-sm">
                {problem.title}
              </p>
              <div className="w-full h-px bg-white/20 mb-3" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/90 font-medium leading-snug flex-1 mr-2">
                  {problem.description} — {problem.disciplineName}
                </span>
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0 group-hover:bg-white/20 transition-colors">
                  <ChevronRight size={18} className="text-white/80" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {isLeaveModalOpen && (
        <LeaveRoomModal
          roomName={room?.name ?? "Sala"}
          isLeaving={isLeaving}
          error={leaveError}
          onConfirm={async () => {
            if (await leaveRoom()) {
              setIsLeaveModalOpen(false);
            }
          }}
          onClose={closeLeaveModal}
        />
      )}
    </main>
  );
}
