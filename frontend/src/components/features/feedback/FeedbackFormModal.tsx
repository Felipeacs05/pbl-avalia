// src/components/features/feedback/FeedbackFormModal.tsx
"use client";

import React, { useState } from "react";
import { X, User, Users, Send } from "lucide-react";
import type {
  FeedbackPayload,
  FeedbackStudentOption,
  FeedbackTargetType,
} from "../../../types/feedback";

export interface FeedbackFormModalProps {
  problemId: string;
  sessionId?: string;
  students: FeedbackStudentOption[];
  onClose: () => void;
  onSubmit: (payload: FeedbackPayload) => Promise<unknown>;
}

export function FeedbackFormModal({
  problemId,
  sessionId,
  students,
  onClose,
  onSubmit,
}: FeedbackFormModalProps) {
  const [targetType, setTargetType] = useState<FeedbackTargetType>("INDIVIDUAL");
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const isIndividual = targetType === "INDIVIDUAL";
  const isFormInvalid =
    !message.trim() || (isIndividual && !selectedStudentId) || isSubmitting;

  const handleTabSwitch = (type: FeedbackTargetType) => {
    setTargetType(type);
    setError(null);
    if (type === "CLASS") {
      setSelectedStudentId("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormInvalid) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        problemId,
        sessionId,
        targetType,
        studentId: isIndividual ? selectedStudentId : undefined,
        studentIds: !isIndividual ? students.map((s) => s.id) : undefined,
        message: message.trim(),
      });
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Erro ao enviar feedback.";
      setError(msg);
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
      data-testid="feedback-modal-backdrop"
    >
      <div
        className="bg-surface border border-outline w-full max-w-md rounded-3xl p-6 text-on-surface shadow-2xl relative"
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Fechar"
          className="absolute top-4 right-4 min-w-11 min-h-11 w-11 h-11 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-high transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>

        <h2 id="feedback-modal-title" className="text-xl font-bold mb-1 pr-10 text-on-surface">
          Enviar Feedback
        </h2>
        <p className="text-xs text-on-surface-variant mb-5">
          Direcione orientações qualitativas para um aluno ou para toda a turma.
        </p>

        {/* Seletor de Abas: Individual vs Toda a Turma */}
        <div
          role="tablist"
          aria-label="Tipo de destinatário do feedback"
          className="grid grid-cols-2 gap-2 bg-surface-high border border-outline p-1.5 rounded-xl mb-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isIndividual}
            data-testid="tab-individual"
            onClick={() => handleTabSwitch("INDIVIDUAL")}
            className={`flex items-center justify-center gap-2 min-h-10 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              isIndividual
                ? "bg-primary text-on-primary shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <User size={15} />
            <span>Individual</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={!isIndividual}
            data-testid="tab-class"
            onClick={() => handleTabSwitch("CLASS")}
            className={`flex items-center justify-center gap-2 min-h-10 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              !isIndividual
                ? "bg-primary text-on-primary shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <Users size={15} />
            <span>Toda a Turma</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 bg-danger-container border border-danger/40 text-on-danger-container p-3 rounded-xl text-xs font-semibold"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isIndividual && (
            <div>
              <label
                htmlFor="student-select"
                className="block text-xs font-semibold mb-1.5 text-on-surface"
              >
                Aluno destinatário
              </label>
              <select
                id="student-select"
                data-testid="student-select"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                disabled={isSubmitting}
                className="w-full min-h-11 bg-surface-high border border-outline-strong text-on-surface rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-accent"
                required
              >
                <option value="">Selecione um aluno...</option>
                {students.map((stu) => (
                  <option key={stu.id} value={stu.id}>
                    {stu.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="feedback-textarea"
              className="block text-xs font-semibold mb-1.5 text-on-surface"
            >
              Mensagem de Feedback
            </label>
            <textarea
              id="feedback-textarea"
              data-testid="feedback-textarea"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={isSubmitting}
              placeholder={
                isIndividual
                  ? "Escreva o feedback privado para o aluno selecionado..."
                  : "Escreva o feedback geral para toda a turma..."
              }
              className="w-full bg-surface-high border border-outline-strong text-on-surface placeholder:text-on-surface-variant rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-accent resize-none"
              required
            />
          </div>

          <button
            type="submit"
            data-testid="submit-feedback-btn"
            disabled={isFormInvalid}
            className="w-full min-h-11 bg-primary hover:bg-primary-hover-hover text-on-primary py-3 rounded-xl font-bold text-sm shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send size={16} />
            <span>{isSubmitting ? "Enviando..." : "Enviar Feedback"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
