// src/components/features/disciplines/CreateProblemModal.tsx

// Modal "Criar problema" (e "Editar problema", quando recebe `problem`)
// Não chama a API sozinho: avisa a página pelo onSubmit, e a página cria/salva e navega.
// Na edição, também dá acesso ao Pré-set de Critérios do problema.
"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";

const TITLE_MAX_LENGTH = 100;

interface CreateProblemModalProps {
  problem?: { title: string; description: string }; // quando existe, o modal está editando este problema
  onClose: () => void;
  onSubmit: (input: { title: string; description: string }) => Promise<void>;
  onEditPreset?: () => void; // só na edição: abre o Pré-set de Critérios
}

export function CreateProblemModal({ problem, onClose, onSubmit, onEditPreset }: CreateProblemModalProps) {
  const isEditing = Boolean(problem);
  const [title, setTitle] = useState(problem?.title ?? "");
  const [description, setDescription] = useState(problem?.description ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fecha com Esc (menos durante o envio, para não perder o problema no meio da criação)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, isSubmitting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Título vazio ou só com espaços não salva o problema
    if (!title.trim()) {
      setError("O título do problema não pode ficar vazio.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      // Quem fecha o modal é a página (navegando para o Pré-set na criação, ou fechando na edição)
      await onSubmit({ title: title.trim(), description: description.trim() });
    } catch {
      setError(`Não foi possível ${isEditing ? "salvar" : "criar"} o problema. Tente novamente.`);
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-problem-title"
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-surface border border-outline w-full max-w-sm rounded-3xl p-6 text-on-surface shadow-2xl relative"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Fechar modal"
          className="absolute top-4 right-4 min-w-11 min-h-11 w-11 h-11 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-high transition-colors disabled:opacity-50 cursor-pointer"
        >
          <X size={20} />
        </button>

        <h2 id="create-problem-title" className="text-xl font-bold mb-1 pr-10 text-on-surface">
          {isEditing ? "Editar problema" : "Criar problema"}
        </h2>
        <p className="text-xs text-on-surface-variant mb-4">
          {isEditing
            ? "Altere o nome do problema ou o pré-set de critérios."
            : "O problema começa com os critérios padrão. Você ajusta depois em Critérios e pesos."}
        </p>

        {error && (
          <div role="alert" className="mb-4 bg-danger-container border border-danger/40 text-on-danger-container p-3 rounded-xl text-sm font-semibold">
            {error}
          </div>
        )}

        <div className="space-y-4 mb-6">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="problem-title" className="block text-sm font-semibold text-on-surface">
                Título
              </label>
              <span className="text-xs text-on-surface-variant tabular-nums" aria-hidden="true">
                {title.length}/{TITLE_MAX_LENGTH}
              </span>
            </div>
            <input
              id="problem-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              disabled={isSubmitting}
              maxLength={TITLE_MAX_LENGTH}
              placeholder="Problema 1"
              autoFocus
              className="w-full min-h-11 bg-surface-high border border-outline-strong text-on-surface placeholder:text-on-surface-variant rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div>
            <label htmlFor="problem-description" className="block text-sm font-semibold mb-1 text-on-surface">
              Descrição
            </label>
            <textarea
              id="problem-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              placeholder="Descreva a situação-problema"
              rows={3}
              className="w-full bg-surface-high border border-outline-strong text-on-surface placeholder:text-on-surface-variant rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-accent resize-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-11 bg-primary hover:bg-primary-hover-hover text-on-primary py-3 rounded-xl font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (isEditing ? "Salvando..." : "Criando...") : isEditing ? "Salvar" : "Criar"}
        </button>

        {isEditing && onEditPreset && (
          <button
            type="button"
            onClick={onEditPreset}
            disabled={isSubmitting}
            className="w-full min-h-11 mt-3 border border-outline-strong hover:bg-surface-high text-on-surface py-3 rounded-xl font-bold text-sm transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
          >
            Editar pré-set de critérios
          </button>
        )}
      </form>
    </div>
  );
}
