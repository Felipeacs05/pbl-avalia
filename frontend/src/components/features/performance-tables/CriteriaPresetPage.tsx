// src/components/features/performance-tables/CriteriaPresetPage.tsx

// Tela "Pre-set de Critérios" (US07)
// Lista interativa (SPA): adicionar, editar e remover critérios atualiza a tela na hora,
// sem recarregar a página. As mudanças só vão para o back-end em "Salvar Pre-set".
"use client";

import React, { useState } from "react";
import { ArrowLeft, Plus, Loader2 } from "lucide-react";
import { useRooms } from "../../../hooks/useRooms";
import { useCriteriaPreset } from "../../../hooks/useCriteriaPreset";
import type { PresetCriterion } from "../../../types/performanceTable";
import { Toast } from "../../ui/Toast";
import { PresetCriterionCard } from "./PresetCriterionCard";
import { PresetToggleCard } from "./PresetToggleCard";
import { CriterionFormModal } from "./CriterionFormModal";

interface CriteriaPresetPageProps {
  roomId: string;                    // usado no selo do cabeçalho (ex.: "Código TEC499")
  presetId?: string;                 // de quem é o pré-set; sem ele, usa o da sala
  onBack?: () => void;
  onSaved?: () => void;              // chamado depois de salvar com sucesso (ex.: ir para o problema)
  allowSaveWithoutChanges?: boolean; // true na criação do problema: dá para aceitar o pré-set padrão sem mexer
}

// Controla o modal: fechado, adicionando um novo ou editando um existente
type ModalState = { mode: "closed" } | { mode: "add" } | { mode: "edit"; criterion: PresetCriterion };

export function CriteriaPresetPage({
  roomId,
  presetId = roomId,
  onBack,
  onSaved,
  allowSaveWithoutChanges = false,
}: CriteriaPresetPageProps) {
  const { rooms } = useRooms();
  const {
    criteria,
    isLoading,
    isSaving,
    hasChanges,
    toast,
    clearToast,
    addCriterion,
    updateCriterion,
    removeCriterion,
    toggleCriterion,
    savePreset,
  } = useCriteriaPreset(presetId);

  const [modal, setModal] = useState<ModalState>({ mode: "closed" });
  // Aviso de tabela sem critério (CT-BND-06): o bloqueio é da tela, nada vai para o service
  const [showNoCriteriaWarning, setShowNoCriteriaWarning] = useState(false);
  const hasWeightedCriteria = criteria.some((c) => !c.isToggle);

  const canSave = (hasChanges || allowSaveWithoutChanges) && !isSaving;

  const handleSave = async () => {
    if (!hasWeightedCriteria) {
      setShowNoCriteriaWarning(true);
      return;
    }
    const ok = await savePreset();
    if (ok) onSaved?.();
  };

  // Mesmo selo de sala das outras telas (ex.: "Código TEC499")
  const room = rooms.find((r) => r.id === roomId);
  const roomCodeTag = room ? `Código ${room.code}` : "...";

  // Soma dos pesos (%): só informativa, quem recusa total diferente de 100% é o back-end (422), como na US08
  // Auto Avaliação e Avaliação em pares são toggles: ficam fora da lista de critérios e da soma
  const weightedCriteria = criteria.filter((c) => !c.isToggle);
  const toggleCriteria = criteria.filter((c) => c.isToggle);
  const totalWeight = weightedCriteria.reduce((sum, c) => sum + c.weight, 0);
  const is100 = totalWeight === 100;

  // Nomes dos outros critérios, para o modal bloquear nome repetido
  const editingId = modal.mode === "edit" ? modal.criterion.id : null;
  const otherNames = criteria.filter((c) => c.id !== editingId).map((c) => c.name);

  const renderCard = (criterion: PresetCriterion) => (
    <li key={criterion.id}>
      <PresetCriterionCard
        criterion={criterion}
        onEdit={() => setModal({ mode: "edit", criterion })}
        onRemove={() => removeCriterion(criterion.id)}
      />
    </li>
  );

  return (
    <div className="w-full min-h-screen bg-bg text-on-surface flex flex-col font-sans">
      {toast && <Toast message={toast.message} type={toast.type} onClose={clearToast} />}

      {/* Cabeçalho igual ao das telas de sessão */}
      <header className="w-full bg-surface/80 backdrop-blur-md border-b border-outline/70 sticky top-0 z-40 px-4 sm:px-6 py-3 flex items-center justify-between">
        {onBack ? (
          <button
            onClick={onBack}
            type="button"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-high active:scale-95 transition-all text-on-surface cursor-pointer"
            aria-label="Voltar"
          >
            <ArrowLeft size={22} />
          </button>
        ) : (
          <div className="w-10" aria-hidden="true" />
        )}
        <div className="bg-primary-container text-accent text-xs font-semibold px-5 py-1.5 rounded-full tracking-wide select-none">
          {roomCodeTag}
        </div>
        <div className="w-10" aria-hidden="true" />
      </header>

      <main className="flex-1 w-full max-w-md md:max-w-xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        {/* Título solto (não em caixa com borda, que parecia botão) */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">Critérios e pesos</h1>
          <p className="text-sm text-on-surface-variant mt-1">Critérios usados na tabela de desempenho deste problema.</p>
        </div>

        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-3 border-outline-strong border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-on-surface-variant animate-pulse font-medium">Carregando critérios...</p>
          </div>
        ) : (
          <>
            {toggleCriteria.length > 0 && (
              <section className="flex flex-col gap-2.5" aria-labelledby="toggles-title">
                <h2 id="toggles-title" className="text-sm font-semibold text-on-surface-variant px-1">
                  Avaliações
                </h2>
                <ul className="flex flex-col gap-2.5 list-none p-0">
                  {toggleCriteria.map((c) => (
                    <li key={c.id}>
                      <PresetToggleCard
                        title={c.name}
                        isChecked={Boolean(c.enabled)}
                        onToggle={() => toggleCriterion(c.id)}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="flex flex-col gap-2.5" aria-labelledby="criteria-title">
              <h2 id="criteria-title" className="text-sm font-semibold text-on-surface-variant px-1">
                Critérios
              </h2>
              {weightedCriteria.length === 0 ? (
                <p className="text-xs italic text-on-surface-variant px-1">Nenhum critério cadastrado.</p>
              ) : (
                <ul className="flex flex-col gap-2.5 list-none p-0">{weightedCriteria.map(renderCard)}</ul>
              )}

              <button
                type="button"
                onClick={() => setModal({ mode: "add" })}
                className="w-full min-h-11 bg-surface border border-outline-strong hover:bg-surface-high active:scale-[0.99] text-on-surface py-2.5 px-6 rounded-full font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus size={18} aria-hidden="true" />
                <span>Adicionar Critério</span>
              </button>
            </section>

            <div className="w-full bg-surface rounded-2xl border border-outline p-4 flex items-center justify-between shadow-xs">
              <span className="text-sm font-bold text-on-surface">Soma dos pesos</span>
              <span
                role="status"
                className={`font-bold text-base transition-colors ${is100 ? "text-green-400" : "text-red-400"}`}
              >
                {totalWeight}%
              </span>
            </div>

            <div className="w-full pt-6 pb-6 mt-auto flex flex-col gap-2">
              {!is100 && (
                <p className="text-xs text-center text-on-surface-variant font-medium">
                  A soma dos pesos deve ser 100%. Se não for, o servidor recusa o envio.
                </p>
              )}
              {hasChanges && (
                <p className="text-xs text-center text-on-surface-variant">Há alterações não salvas.</p>
              )}
              {showNoCriteriaWarning && !hasWeightedCriteria && (
                <p className="text-xs text-center text-red-400 font-semibold">
                  Adicione pelo menos um critério antes de salvar o pré-set.
                </p>
              )}
              {/* Na edição comum, só ativa quando algo mudou. Na criação do problema, já vem ativo
                  para o professor poder aceitar o pré-set padrão. */}
              <button
                type="button"
                onClick={handleSave}
                disabled={!canSave}
                className="w-full min-h-11 bg-primary hover:bg-primary-hover active:scale-[0.99] text-on-primary py-3.5 px-6 rounded-full font-semibold text-base shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-surface-highest disabled:text-on-surface-variant disabled:shadow-none disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {isSaving && <Loader2 size={20} className="animate-spin" aria-hidden="true" />}
                <span>{isSaving ? "Salvando..." : "Salvar Pre-set"}</span>
              </button>
            </div>
          </>
        )}
      </main>

      {/* key: remonta o modal a cada abertura, para começar com os dados do critério certo */}
      {modal.mode !== "closed" && (
        <CriterionFormModal
          key={modal.mode === "edit" ? modal.criterion.id : "new"}
          isOpen
          criterion={modal.mode === "edit" ? modal.criterion : null}
          existingNames={otherNames}
          onClose={() => setModal({ mode: "closed" })}
          onSubmit={(input) =>
            modal.mode === "edit" ? updateCriterion(modal.criterion.id, input) : addCriterion(input)
          }
        />
      )}
    </div>
  );
}
