// src/app/teacher-rooms/[id]/disciplines/page.tsx
"use client";

import React, { Suspense, useCallback, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useRooms } from "../../../../hooks/useRooms";
import { useDisciplines } from "../../../../hooks/useDiscipline";
import { DisciplineHeader } from "../../../../components/features/disciplines/DisciplineHeader";
import { ProblemCard } from "../../../../components/features/disciplines/ProblemCard";
import { DisciplineTabBar } from "../../../../components/features/disciplines/DisciplineTabBar";
import { BottomTabBar } from "../../../../components/features/navigation/BottomTabBar";
import { PrimaryButton } from "../../../../components/ui/PrimaryButton";
import { PhotoRosterList } from "../../../../components/PhotoRoster/PhotoRosterList";
import { ArrowLeft, Share2, BookOpen, Table2, Plus } from "lucide-react";
import { CreateProblemModal } from "../../../../components/features/disciplines/CreateProblemModal";
import { ReportExportPanel } from "../../../../components/features/reports/ReportExportPanel";
import { ReportExportModal } from "../../../../components/features/reports/ReportExportModal";
import { problemService } from "../../../../services/problemService";
import { ConfirmModal } from "../../../../components/ui/ConfirmModal";
import { Toast } from "../../../../components/ui/Toast";
import { getRoomHueLgBgClass } from "../../../../utils/roomColor";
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

  const showNewProblemAction = activeTab === "subject" && Boolean(discipline);
  const bannerLgBgClass = getRoomHueLgBgClass(room?.code || roomId);

  return (
    <main className="w-full min-h-screen bg-bg font-sans relative flex flex-col lg:pl-[264px]">
      <BottomTabBar activeTab="teacher" desktopOnly />

      <div className="bg-surface border-b border-outline px-4 sm:px-6 py-3 lg:h-16 lg:px-6 lg:py-0 sticky top-0 z-40 flex items-center justify-between w-full">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/teacher-rooms")}
            className="min-w-11 min-h-11 w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-high transition-colors active:scale-95 cursor-pointer text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            aria-label="Voltar"
          >
            <ArrowLeft size={20} className="text-accent lg:text-on-surface" aria-hidden="true" />
          </button>
          <span className="text-xs sm:text-sm lg:text-[13px] font-semibold lg:font-bold text-on-primary-container bg-primary-container border border-outline/60 lg:border-0 px-3.5 sm:px-4 lg:px-2.5 py-1.5 lg:py-[5px] rounded-xl lg:rounded-lg tracking-wide lg:tracking-[0.04em] select-none">
            {isLoading
              ? "..."
              : room
                ? `${room.code} ${room.semester ?? ""}`.trim()
                : "Sala"}
          </span>
        </div>
        <button
          onClick={() => {
            if (navigator.clipboard) {
              navigator.clipboard.writeText(window.location.href);
            }
          }}
          className="min-w-11 min-h-11 w-11 h-11 rounded-full bg-surface-high lg:bg-primary-container border border-outline lg:border-0 flex items-center justify-center hover:bg-primary-container lg:hover:brightness-110 transition-colors active:scale-95 cursor-pointer text-accent lg:text-on-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          aria-label="Compartilhar"
        >
          <Share2 size={18} aria-hidden="true" />
        </button>
      </div>

      {/* Top tabs on desktop (lg:), fixed bottom tab bar on mobile/tablet (< lg) */}
      <DisciplineTabBar
        activeTab={activeTab}
        roomId={roomId}
        onTabChange={handleTabChange}
        desktopMode="top-tabs"
        mobileActionPaddingClass={showNewProblemAction ? "pt-[66px]" : undefined}
      />

      {/* Scrollable content */}
      <div className="flex-1 px-4 sm:px-6 pt-6 pb-52 lg:px-10 lg:py-8 lg:pb-12 overflow-y-auto w-full max-w-5xl lg:max-w-[1200px] mx-auto">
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
                {/* Discipline header (full-width colored banner in lg:) */}
                <DisciplineHeader
                  name={discipline.name}
                  description={discipline.description}
                  bannerLgBgClass={bannerLgBgClass}
                />

                <div className="space-y-6 lg:space-y-0 lg:grid lg:grid-cols-1 min-[1364px]:grid-cols-[minmax(0,1fr)_340px] lg:gap-6 lg:items-start w-full">
                  {/* Problem list (left column on lg:) */}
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

                  {/* Right actions column (340px on desktop >= 1100px useful width) */}
                  <div className="flex flex-col gap-6 lg:gap-3.5 w-full">
                    <div className="fixed bottom-[80px] left-4 right-4 sm:left-6 sm:right-6 md:max-w-sm md:mx-auto z-[51] lg:static lg:max-w-none lg:mx-0 lg:w-full">
                      <PrimaryButton
                        icon={<Plus size={20} strokeWidth={2.5} />}
                        onClick={() => setIsCreateProblemOpen(true)}
                        className="lg:h-12 lg:min-h-12 lg:py-0 lg:px-6 lg:rounded-full lg:text-[15px]"
                      >
                        Novo Problema
                      </PrimaryButton>
                    </div>

                    {/* Relatório final da turma na tela, com as notas por problema (US20) */}
                    <button
                      type="button"
                      onClick={() => router.push(`/teacher-rooms/${roomId}/reports/final`)}
                      className="w-full min-h-11 lg:h-12 lg:min-h-12 py-3.5 lg:py-0 px-5 lg:px-6 rounded-2xl lg:rounded-full font-semibold text-sm lg:text-[15px] shadow-sm lg:shadow-none transition-all flex items-center justify-center gap-2 bg-surface lg:bg-transparent border border-outline-strong text-on-surface hover:bg-primary-container hover:text-on-primary-container lg:hover:bg-surface-high lg:hover:text-on-surface active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <Table2 size={18} className="lg:hidden" aria-hidden="true" />
                      <span>Ver Relatório Final da Turma</span>
                    </button>

                    {/* Painel de Exportação do Relatório Final da Turma (US19) */}
                    <ReportExportPanel scope={{ type: "class", roomId }} desktopSidebar />
                  </div>
                </div>
              </>
            )}

            {(!discipline || isLoading) && (
              <>
                <button
                  type="button"
                  onClick={() => router.push(`/teacher-rooms/${roomId}/reports/final`)}
                  className="w-full min-h-11 py-3.5 px-5 rounded-2xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 bg-surface border border-outline-strong text-on-surface hover:bg-primary-container hover:text-on-primary-container active:scale-[0.98] cursor-pointer"
                >
                  <Table2 size={18} aria-hidden="true" />
                  <span>Ver Relatório Final da Turma</span>
                </button>
                <ReportExportPanel scope={{ type: "class", roomId }} />
              </>
            )}
          </div>
        )}
      </div>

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
