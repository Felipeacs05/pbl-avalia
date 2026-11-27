// src/app/teacher-rooms/[id]/disciplines/page.tsx
"use client";

import React, { Suspense, useCallback, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useRooms } from "../../../../hooks/useRooms";
import { useDisciplines } from "../../../../hooks/useDiscipline";
import { DisciplineHeader } from "../../../../components/features/disciplines/DisciplineHeader";
import { ProblemCard } from "../../../../components/features/disciplines/ProblemCard";
import { DisciplineTabBar } from "../../../../components/features/disciplines/DisciplineTabBar";
import { PhotoRosterList } from "../../../../components/PhotoRoster/PhotoRosterList";
import { ArrowLeft, Share2, BookOpen, Table2 } from "lucide-react";
import { CreateProblemModal } from "../../../../components/features/disciplines/CreateProblemModal";
import { ReportExportPanel } from "../../../../components/features/reports/ReportExportPanel";
import { ReportExportModal } from "../../../../components/features/reports/ReportExportModal";
import { problemService } from "../../../../services/problemService";
import { ConfirmModal } from "../../../../components/ui/ConfirmModal";
import { Toast } from "../../../../components/ui/Toast";
import type { Problem } from "../../../../types/discipline";

// Ação dos botões do card de problema que está esperando confirmação
type ProblemAction = { type: "extract" | "delete"; problem: Problem };

function DisciplinesContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const roomId = String(params.id);

  const { rooms, isLoading: isLoadingRooms } = useRooms();
  // (refetch, para atualizar a lista depois de excluir)
  const { disciplines, isLoading: isLoadingDisciplines, refetch } =
    useDisciplines(roomId);

  // Deriva a aba ativa diretamente do searchParams (evita useEffect e useState desnecessários)
  const tabParam = searchParams.get("tab");
  const activeTab: "subject" | "groups" | "people" =
    tabParam === "people" ? "people" : "subject";

  const room = rooms.find((r) => r.id === roomId);

  const discipline = disciplines[0] ?? null;

  const isLoading = isLoadingRooms || isLoadingDisciplines;

  // Criar problema: o modal coleta título e descrição; depois de criado, o professor
  // vai direto para o Pré-set de Critérios desse problema (e de lá para a tela do problema).
  const [isCreateProblemOpen, setIsCreateProblemOpen] = useState(false);

  const handleCreateProblem = async (input: { title: string; description: string }) => {
    if (!discipline) throw new Error("Nenhuma disciplina nesta sala.");
    const created = await problemService.createProblem(discipline.id, input);
    router.push(`/teacher-rooms/${roomId}/problems/${created.id}/preset`);
  };

  // Editar problema: o mesmo modal da criação, preenchido; também leva ao Pré-set de Critérios
  const [editingProblem, setEditingProblem] = useState<Problem | null>(null);

  const handleEditProblem = async (input: { title: string; description: string }) => {
    if (!editingProblem) return;
    await problemService.updateProblem(editingProblem.id, input);
    await refetch();
    setEditingProblem(null);
    setToastMessage(`Problema "${input.title}" atualizado.`);
  };

  // Botões do card: extrair e excluir abrem o modal de confirmação primeiro; editar vai direto
  const [pendingAction, setPendingAction] = useState<ProblemAction | null>(null);
  const [extractingProblem, setExtractingProblem] = useState<Problem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const clearToast = useCallback(() => setToastMessage(null), []); // função estável: o Toast reinicia o timer se ela mudar

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    const { type, problem } = pendingAction;

    if (type === "extract") {
      setPendingAction(null);
      setExtractingProblem(problem);
    } else {
      await problemService.deleteProblem(problem.id); // se falhar, o modal mostra o erro e continua aberto
      await refetch();
      setPendingAction(null);
      setToastMessage(`Problema "${problem.title}" excluído.`);
    }
  };

  // Textos do modal de confirmação para cada ação
  const confirmTexts = pendingAction && {
    extract: {
      title: "Extrair arquivo",
      message: <>Deseja extrair o arquivo do problema <strong>{pendingAction.problem.title}</strong>?</>,
      confirmLabel: "Extrair",
    },
    delete: {
      title: "Excluir problema",
      message: (
        <>
          Tem certeza que deseja excluir <strong>{pendingAction.problem.title}</strong>? Essa ação não pode ser desfeita.
        </>
      ),
      confirmLabel: "Excluir",
    },
  }[pendingAction.type];

  const handleTabChange = (tab: "subject" | "groups" | "people") => {
    if (tab === "groups") {
      router.push(`/teacher-rooms/${roomId}/groups`);
    } else {
      // Sincroniza alterando a URL sem re-render em cascata
      const newSearchParams = new URLSearchParams(searchParams.toString());
      if (tab === "people") {
        newSearchParams.set("tab", "people");
      } else {
        newSearchParams.delete("tab");
      }
      router.push(`?${newSearchParams.toString()}`, { scroll: false });
    }
  };

  return (
    <main className="w-full min-h-screen bg-bg font-sans relative flex flex-col">
      <div className="bg-surface border-b border-outline px-4 sm:px-6 py-3 sticky top-0 z-40 flex items-center justify-between w-full">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/teacher-rooms")}
            className="min-w-11 min-h-11 w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-high transition-colors active:scale-95 cursor-pointer text-on-surface"
            aria-label="Voltar"
          >
            <ArrowLeft size={20} className="text-accent" />
          </button>
          <span className="text-xs sm:text-sm font-semibold text-on-primary-container bg-primary-container border border-outline/60 px-3.5 sm:px-4 py-1.5 rounded-xl tracking-wide">
            {isLoading
              ? "..."
              : room
                ? `${room.code} ${room.semester ?? ""}`
                : "Sala"}
          </span>
        </div>
        <button
          onClick={() => {
            if (navigator.clipboard) {
              navigator.clipboard.writeText(window.location.href);
            }
          }}
          className="min-w-11 min-h-11 w-11 h-11 rounded-full bg-surface-high border border-outline flex items-center justify-center hover:bg-primary-container transition-colors active:scale-95 cursor-pointer text-accent"
          aria-label="Compartilhar"
        >
          <Share2 size={18} />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 px-4 sm:px-6 pt-6 pb-52 overflow-y-auto w-full max-w-5xl mx-auto">
        {activeTab === "people" ? (
          /* ===== CARÔMETRO VIEW ===== */
          <div className="w-full animate-in fade-in duration-200">
            <PhotoRosterList roomId={roomId} />
          </div>
        ) : (
          /* ===== MATÉRIA (PROBLEMAS) VIEW ===== */
          <div className="space-y-6 w-full animate-in fade-in duration-200">
            {isLoading ? (
              <div className="mt-20 text-center">
                <div className="w-8 h-8 border-3 border-outline-strong border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-on-surface-variant animate-pulse">
                  Carregando disciplina...
                </p>
              </div>
            ) : !discipline ? (
              <div className="mt-10 text-center">
                <BookOpen size={48} className="mx-auto text-on-surface-variant mb-3" />
                <p className="text-sm text-on-surface-variant">
                  Nenhuma disciplina cadastrada nesta sala.
                </p>
              </div>
            ) : (
              <>
                {/* Discipline header */}
                <DisciplineHeader
                  name={discipline.name}
                  description={discipline.description}
                />

                {/* Problem list */}
                <div className="space-y-4 w-full">
                  {discipline.problems.length === 0 ? (
                    <div className="bg-surface rounded-2xl border border-dashed border-outline-strong p-8 text-center">
                      <BookOpen size={36} className="mx-auto text-on-surface-variant mb-2" />
                      <p className="text-sm font-semibold text-on-surface">Nenhum problema criado ainda.</p>
                      <p className="text-xs text-on-surface-variant mt-1">Toque no botão &quot;+ Novo Problema&quot; abaixo para cadastrar seu primeiro problema PBL.</p>
                    </div>
                  ) : (
                    <ol className="space-y-4 w-full list-none p-0 m-0">
                      {discipline.problems.map((problem) => (
                        <li key={problem.id}>
                          <ProblemCard
                            problem={problem}
                            onClick={() => {
                              router.push(
                                `/teacher-rooms/${roomId}/problems/${problem.id}`
                              );
                            }}
                            onViewStats={() => setPendingAction({ type: "extract", problem })}
                            onEdit={() => setEditingProblem(problem)}
                            onDelete={() => setPendingAction({ type: "delete", problem })}
                          />
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </>
            )}

            {/* Relatório final da turma na tela, com as notas por problema (US20) */}
            <button
              type="button"
              onClick={() => router.push(`/teacher-rooms/${roomId}/reports/final`)}
              className="w-full min-h-11 py-3.5 px-5 rounded-2xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 bg-surface border border-outline-strong text-on-surface hover:bg-primary-container hover:text-on-primary-container active:scale-[0.98] cursor-pointer"
            >
              <Table2 size={18} aria-hidden="true" />
              <span>Ver Relatório Final da Turma</span>
            </button>

            {/* Painel de Exportação do Relatório Final da Turma (US19) */}
            <ReportExportPanel scope={{ type: "class", roomId }} />
          </div>
        )}
      </div>

      {/* Bottom Navigation Bar */}
      <DisciplineTabBar
        activeTab={activeTab}
        roomId={roomId}
        onTabChange={handleTabChange}
        onNewProblem={
          activeTab === "subject" && discipline
            ? () => setIsCreateProblemOpen(true)
            : undefined
        }
      />

      {pendingAction && confirmTexts && (
        <ConfirmModal
          title={confirmTexts.title}
          message={confirmTexts.message}
          confirmLabel={confirmTexts.confirmLabel}
          variant={pendingAction.type === "delete" ? "danger" : "default"}
          onConfirm={handleConfirmAction}
          onClose={() => setPendingAction(null)}
        />
      )}
      {toastMessage && <Toast message={toastMessage} type="success" onClose={clearToast} />}

      {extractingProblem && (
        <ReportExportModal
          scope={{
            type: "problem",
            roomId,
            problemId: extractingProblem.id,
          }}
          onClose={() => setExtractingProblem(null)}
        />
      )}

      {editingProblem && (
        <CreateProblemModal
          problem={editingProblem}
          onClose={() => setEditingProblem(null)}
          onSubmit={handleEditProblem}
          onEditPreset={() =>
            router.push(`/teacher-rooms/${roomId}/problems/${editingProblem.id}/preset`)
          }
        />
      )}

      {isCreateProblemOpen && (
        <CreateProblemModal
          onClose={() => setIsCreateProblemOpen(false)}
          onSubmit={handleCreateProblem}
        />
      )}
    </main>
  );
}

export default function DisciplinesPage() {
  return (
    <Suspense
      fallback={
        <main className="w-full min-h-screen bg-bg flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-outline-strong border-t-transparent rounded-full animate-spin" />
        </main>
      }
    >
      <DisciplinesContent />
    </Suspense>
  );
}
