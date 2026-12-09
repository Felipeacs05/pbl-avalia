// src/components/features/attendance/StudentTagsModal.tsx
"use client";

import React, { useEffect, useState } from "react";
import { X, Plus, Tag as TagIcon } from "lucide-react";
import { authFetch } from "../../../services/authFetch";
import { IS_TEST, USE_REAL_API } from "../../../services/apiMode";

interface StudentTagsModalProps {
  isOpen: boolean;
  roomId?: string;
  studentName: string;
  initialTags?: string[];
  onClose: () => void;
  onSaveTags: (tags: string[]) => void;
}

// Marcações fixas: positivas em verde e de atenção em âmbar; as criadas na sala ficam neutras
const POSITIVE_TAGS = ["Participativo", "Boa argumentação", "Liderança colaborativa", "Pontual", "Comunicação clara"];
const ATTENTION_TAGS = ["Uso de celular/notebook fora de contexto", "Atraso", "Não participação"];
const DEFAULT_SUGGESTIONS = [...POSITIVE_TAGS, ...ATTENTION_TAGS];

function tagToneClass(tag: string): string {
  const key = tag.toLowerCase();
  if (POSITIVE_TAGS.some((t) => t.toLowerCase() === key)) {
    return "border-success/40 bg-success-container text-on-success-container";
  }
  if (ATTENTION_TAGS.some((t) => t.toLowerCase() === key)) {
    return "border-warning/40 bg-warning-container text-on-warning-container";
  }
  return "border-outline-strong bg-surface-high text-on-surface";
}

export function StudentTagsModal({
  isOpen,
  roomId,
  studentName,
  initialTags = [],
  onClose,
  onSaveTags,
}: StudentTagsModalProps) {
  const [tags, setTags] = useState<string[]>(initialTags);
  const [inputValue, setInputValue] = useState("");
  const [customSuggestions, setCustomSuggestions] = useState<string[]>([]);

  useEffect(() => {
    setTags(initialTags);
  }, [initialTags, isOpen]);

  useEffect(() => {
    if (!isOpen || !roomId || !USE_REAL_API || IS_TEST) return;
    let active = true;
    authFetch(`/api/v1/rooms/${roomId}/behavior-tags`, { method: "GET" })
      .then((res) => (res.ok ? (res.json() as Promise<Array<{ name?: string }>>) : []))
      .then((items) => {
        if (!active || !Array.isArray(items)) return;
        const names = items
          .map((item) => item?.name?.trim())
          .filter((name): name is string => Boolean(name));
        setCustomSuggestions(names);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen, roomId]);

  if (!isOpen) return null;

  const allSuggestions = Array.from(
    new Map(
      [...DEFAULT_SUGGESTIONS, ...customSuggestions].map((s) => [s.toLowerCase(), s])
    ).values()
  );

  const handleAddTag = (tagToAdd: string, persistCustom = false) => {
    const trimmed = tagToAdd.trim();
    if (!trimmed) return;
    if (!tags.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setTags([...tags, trimmed]);
    }
    if (
      persistCustom &&
      !allSuggestions.some((s) => s.toLowerCase() === trimmed.toLowerCase())
    ) {
      setCustomSuggestions((prev) => [...prev, trimmed]);
      if (roomId && USE_REAL_API && !IS_TEST) {
        authFetch(`/api/v1/rooms/${roomId}/behavior-tags`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmed }),
        }).catch(() => {});
      }
    }
    setInputValue("");
  };

  const handleRemoveTag = (indexToRemove: number) => {
    setTags(tags.filter((_, idx) => idx !== indexToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag(inputValue, true);
    }
  };

  const handleSave = () => {
    onSaveTags(tags);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-tags-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="bg-surface border border-outline w-full max-w-md rounded-3xl p-6 shadow-2xl relative text-on-surface max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          type="button"
          aria-label="Fechar modal de tags"
          className="absolute top-3 right-3 min-w-11 min-h-11 flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors rounded-full hover:bg-surface-high cursor-pointer"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-2 pr-10">
          <div className="w-10 h-10 rounded-2xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
            <TagIcon size={22} />
          </div>
          <div>
            <h2 id="student-tags-title" className="text-xl font-bold text-on-surface leading-tight">
              Marcações de {studentName}
            </h2>
            <p className="text-xs text-on-surface-variant font-medium">
              Observações rápidas de comportamento e participação.
            </p>
          </div>
        </div>

        {/* Input para nova tag */}
        <div className="flex items-center gap-2 mb-4 mt-4">
          <div className="relative flex-1">
            <TagIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Nova marcação ou observação..."
              className="w-full min-h-11 pl-9 pr-3 py-2.5 rounded-xl border border-outline-strong bg-surface-high text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <button
            type="button"
            onClick={() => handleAddTag(inputValue, true)}
            className="min-h-11 py-2.5 px-3.5 bg-primary hover:brightness-110 text-on-primary rounded-2xl text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
          >
            <Plus size={16} />
            <span>Adicionar</span>
          </button>
        </div>

        {/* Tags Atuais do Aluno */}
        <div className="mb-4">
          <span className="text-xs font-semibold text-on-surface-variant mb-2 block">
            Aplicadas ({tags.length})
          </span>
          {tags.length === 0 ? (
            <p className="text-xs text-on-surface-variant italic py-2">
              Nenhuma marcação aplicada ainda.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1">
              {tags.map((tag, idx) => (
                <span
                  key={idx}
                  className={`inline-flex items-center gap-1.5 border text-xs font-semibold px-3 py-1.5 rounded-xl ${tagToneClass(tag)}`}
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(idx)}
                    aria-label={`Remover marcação ${tag}`}
                    className="hover:text-danger transition-colors cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Sugestões Rápidas */}
        <div className="mb-6 pt-3 border-t border-outline">
          <span className="text-xs font-semibold text-on-surface-variant mb-2 block">
            Marcações rápidas da sala
          </span>
          <div className="flex flex-wrap gap-2">
            {allSuggestions.map((suggestion) => {
              const alreadyHas = tags.some((t) => t.toLowerCase() === suggestion.toLowerCase());
              return (
                <button
                  key={suggestion}
                  type="button"
                  disabled={alreadyHas}
                  onClick={() => handleAddTag(suggestion, false)}
                  className={`min-h-9 text-xs px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                    alreadyHas
                      ? "border-outline text-on-surface-variant bg-surface-high opacity-50 cursor-not-allowed"
                      : `${tagToneClass(suggestion)} hover:brightness-110`
                  }`}
                >
                  +{suggestion}
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-11 py-3 px-4 rounded-2xl border border-outline-strong bg-surface-high text-on-surface hover:bg-primary-container font-semibold text-sm transition-colors cursor-pointer text-center"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 min-h-11 py-3 px-4 rounded-2xl bg-primary hover:brightness-110 text-on-primary font-semibold text-sm shadow-sm transition-all cursor-pointer text-center"
          >
            Salvar Tags
          </button>
        </div>
      </div>
    </div>
  );
}
