// src/components/features/behavior-records/BehaviorRecordPanel.tsx
"use client";

import React, { useId, useState } from "react";
import { X } from "lucide-react";
import type { BehaviorRecordInput, BehaviorStudent, BehaviorTag } from "../../../types/behaviorRecord";

// Mesmo limite do backend (@Size(max = 500))
export const BEHAVIOR_TEXT_LIMIT = 500;
const TEXT_TOO_LONG_MESSAGE = `O texto deve ter no máximo ${BEHAVIOR_TEXT_LIMIT} caracteres.`;

interface BehaviorRecordPanelProps {
  student: BehaviorStudent;
  tags: BehaviorTag[];
  isSaving: boolean;
  error: string | null;
  /** Resolve true quando o registro foi salvo. */
  onRegister: (input: BehaviorRecordInput) => Promise<boolean>;
  onClose?: () => void;
}

// 2º toque do registro rápido: a tag predefinida (sem confirmação intermediária)
export function BehaviorRecordPanel({
  student,
  tags,
  isSaving,
  error,
  onRegister,
  onClose,
}: BehaviorRecordPanelProps) {
  const titleId = useId();
  const textId = useId();
  const [text, setText] = useState("");

  const isTooLong = text.length > BEHAVIOR_TEXT_LIMIT;
  const canSaveText = text.trim() !== "" && !isTooLong && !isSaving;
  const alertMessage = isTooLong ? TEXT_TOO_LONG_MESSAGE : error;

  const handleSaveText = () => {
    if (!canSaveText) return;
    void onRegister({ text: text.trim() });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <div className="bg-surface w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl p-6 shadow-2xl relative text-on-surface">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="absolute top-4 right-4 min-h-11 min-w-11 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-high cursor-pointer"
          >
            <X size={20} />
          </button>
        )}

        <h2 id={titleId} className="text-xl font-bold text-on-surface pr-10">
          {student.name}
        </h2>
        <p className="text-xs text-on-surface-variant mt-1 mb-4">Toque em uma tag para registrar o comportamento.</p>

        <div className="flex flex-wrap gap-2 mb-5">
          {tags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              disabled={isSaving}
              onClick={() => void onRegister({ tagId: tag.id })}
              className="min-h-11 min-w-11 px-4 rounded-full border border-outline-strong text-accent text-sm font-semibold hover:bg-primary-container active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {tag.name}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-1.5 mb-4">
          <div className="flex items-center justify-between">
            <label htmlFor={textId} className="text-sm font-semibold text-on-surface">
              Observação
            </label>
            <span
              role="status"
              className={`text-xs font-semibold ${isTooLong ? "text-red-400" : "text-on-surface-variant"}`}
            >
              {text.length}/{BEHAVIOR_TEXT_LIMIT}
            </span>
          </div>
          <textarea
            id={textId}
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isSaving}
            aria-invalid={isTooLong}
            placeholder="Escreva uma observação sobre o comportamento..."
            className={`w-full rounded-xl border p-3 text-sm text-on-surface resize-none focus:outline-none focus:ring-2 disabled:opacity-60 ${
              isTooLong ? "border-red-400 focus:ring-red-300" : "border-outline-strong focus:ring-accent"
            }`}
          />
        </div>

        {alertMessage && (
          <div role="alert" className="mb-4 rounded-xl border border-danger/40 bg-danger-container px-4 py-3 text-xs font-semibold text-red-400">
            {alertMessage}
          </div>
        )}

        <button
          type="button"
          onClick={handleSaveText}
          disabled={!canSaveText}
          className="w-full min-h-11 min-w-11 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Salvar observação
        </button>
      </div>
    </div>
  );
}
