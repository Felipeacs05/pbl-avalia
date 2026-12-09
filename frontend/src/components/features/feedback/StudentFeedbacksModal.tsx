// src/components/features/feedback/StudentFeedbacksModal.tsx
"use client";

import React from "react";
import { X } from "lucide-react";
import type { FeedbackItem } from "../../../types/feedback";

export interface StudentFeedbacksModalProps {
  feedbacks: FeedbackItem[];
  onClose: () => void;
}

export function StudentFeedbacksModal({
  feedbacks,
  onClose,
}: StudentFeedbacksModalProps) {
  return (
    <div
      className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-testid="student-feedbacks-backdrop"
    >
      <div
        className="bg-surface border border-outline w-full max-w-md md:max-w-lg rounded-3xl p-5 text-on-surface shadow-2xl relative max-h-[85vh] flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-feedbacks-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho elevado */}
        <div className="bg-surface-high border border-outline rounded-2xl p-4 mb-4 flex items-center justify-between">
          <div>
            <h2 id="student-feedbacks-title" className="text-lg font-bold text-on-surface">
              Meu feedback
            </h2>
            <p className="text-xs text-on-surface-variant">
              Mensagens do tutor para você e para a turma
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-w-11 min-h-11 w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-on-surface rounded-full hover:bg-surface-highest transition-colors cursor-pointer"
          >
            <X size={22} />
          </button>
        </div>

        {/* Lista de Feedbacks com scrollbar discreta e elegante */}
        <div className="space-y-3 overflow-y-auto pr-1.5 flex-1">
          {feedbacks.map((item) => {
            const isClass = item.targetType === "CLASS";
            const hasGradeAdjustment =
              typeof item.previousGrade === "number" &&
              typeof item.newGrade === "number";
            const isGradeIncreased =
              hasGradeAdjustment &&
              (item.newGrade ?? 0) >= (item.previousGrade ?? 0);

            return (
              <article
                key={item.id}
                data-testid={`feedback-item-${item.id}`}
                className="rounded-2xl p-4 border transition-all bg-surface-high border-outline"
              >
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-outline">
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-lg border ${
                      isClass
                        ? "bg-surface border-outline-strong text-on-surface-variant"
                        : "bg-primary-container border-outline-strong text-on-primary-container"
                    }`}
                  >
                    {isClass ? "Geral" : "Privado"}
                  </span>

                  <span className="text-xs font-semibold text-on-surface-variant">
                    {item.dateLabel}
                  </span>
                </div>

                <p className="text-sm text-on-surface leading-relaxed font-medium">
                  {item.message}
                </p>

                {hasGradeAdjustment && (
                  <div
                    className="mt-3 pt-2 text-center text-sm font-bold tracking-wide"
                    aria-label="Nota modificada pelo tutor"
                  >
                    <span
                      className={
                        isGradeIncreased ? "text-danger" : "text-success"
                      }
                    >
                      {item.previousGrade?.toFixed(1)}
                    </span>
                    <span className="mx-1.5 text-on-surface-variant">→</span>
                    <span
                      className={
                        isGradeIncreased ? "text-success" : "text-danger"
                      }
                    >
                      {item.newGrade?.toFixed(1)}
                    </span>
                  </div>
                )}
              </article>
            );
          })}

          {feedbacks.length === 0 && (
            <div className="text-center py-10 px-4">
              <p className="text-base font-semibold text-on-surface">Nenhum feedback ainda</p>
              <p className="mt-1 text-sm text-on-surface-variant">
                Quando o tutor enviar um feedback para você, ele aparece aqui.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
