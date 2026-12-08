import React, { useState } from "react";
import { X } from "lucide-react";
import type { Student } from "@/types/group";

interface AddMemberModalProps {
  students: Student[];
  onSubmit: (studentId: string) => Promise<void>;
  onClose: () => void;
}

export function AddMemberModal({ students, onSubmit, onClose }: AddMemberModalProps) {
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedStudentId) return;

    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit(selectedStudentId);
      onClose();
    } catch {
      setError("Não foi possível adicionar o aluno.");
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        className="bg-surface border border-outline w-full max-w-sm rounded-3xl p-6 text-on-surface shadow-2xl relative"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-4 right-4 min-w-11 min-h-11 w-11 h-11 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-high transition-colors cursor-pointer"
          aria-label="Fechar"
        >
          <X size={20} />
        </button>

        <h2 className="text-xl font-bold mb-1 pr-10 text-on-surface">Adicionar aluno</h2>
        <p className="text-xs text-on-surface-variant mb-4">
          Escolha um aluno que já entrou na sala.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-4 bg-danger-container border border-danger/40 text-on-danger-container p-3 rounded-xl text-sm font-semibold"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mb-2">
          <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
            {students.map((student) => (
              <label
                key={student.id}
                className="flex items-center space-x-3 p-3 bg-surface-high hover:bg-surface-highest rounded-xl cursor-pointer transition-colors border border-outline"
              >
                <input
                  type="radio"
                  name="student"
                  value={student.id}
                  checked={selectedStudentId === student.id}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="h-4 w-4 accent-primary"
                  aria-label={student.name}
                />
                <span className="text-sm font-medium text-on-surface">{student.name}</span>
              </label>
            ))}
            {students.length === 0 && (
              <div className="text-center py-4">
                <p className="text-sm font-semibold text-on-surface">Nenhum aluno entrou na sala ainda</p>
                <p className="text-xs text-on-surface-variant mt-1">
                  Envie o código ou o link de convite da sala para os alunos.
                </p>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!selectedStudentId || isSubmitting}
            className="w-full min-h-11 bg-primary hover:bg-primary-hover text-on-primary py-3 rounded-full font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:bg-surface-highest disabled:text-on-surface-variant disabled:shadow-none disabled:cursor-not-allowed mt-2"
            aria-label="Adicionar"
          >
            {isSubmitting ? "Adicionando..." : "Adicionar"}
          </button>
        </form>
      </div>
    </div>
  );
}