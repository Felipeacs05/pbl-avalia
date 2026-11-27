import React from "react";
import { Upload } from "lucide-react";

// src/components/features/disciplines/DisciplineHeader.tsx

interface DisciplineHeaderProps {
  name: string;
  description: string;
  onMessageClass?: () => void;
}

export function DisciplineHeader({
  name,
  description,
  onMessageClass,
}: DisciplineHeaderProps) {
  return (
    <div className="mb-6 w-full flex flex-col items-center text-center">
      {/* Discipline title */}
      <div className="relative w-full flex items-center justify-center mb-2">
        <h1 className="text-2xl font-bold text-on-surface tracking-tight leading-tight text-center">
          {name}
        </h1>
        {onMessageClass && (
          <button
            onClick={onMessageClass}
            className="absolute right-0 hidden sm:flex items-center gap-1.5 min-h-11 bg-surface border border-outline-strong rounded-2xl px-3.5 py-2 text-xs font-semibold text-on-surface hover:bg-primary-container transition-colors active:scale-95 shadow-sm cursor-pointer"
            aria-label="Fale para turma"
          >
            <Upload size={14} />
            <span>Fale para turma</span>
          </button>
        )}
      </div>

      {/* Discipline description */}
      <p className="text-sm text-on-surface-variant leading-relaxed text-center max-w-2xl mx-auto mb-3">
        {description}
      </p>

      {/* Message class button on mobile */}
      {onMessageClass && (
        <button
          onClick={onMessageClass}
          className="sm:hidden inline-flex items-center gap-1.5 min-h-11 bg-surface border border-outline-strong rounded-2xl px-3.5 py-2 text-xs font-semibold text-on-surface hover:bg-primary-container transition-colors active:scale-95 shadow-sm cursor-pointer"
          aria-label="Fale para turma"
        >
          <Upload size={14} />
          <span>Fale para turma</span>
        </button>
      )}
    </div>
  );
}
