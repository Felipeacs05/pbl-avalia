// src/components/PhotoRoster/StudentCard.tsx
"use client";

import React, { useState } from "react";
import { Delete } from "lucide-react";
import { getInitials } from "../ui/Avatar"; 
import type { Student } from "../../types/student";

interface StudentCardProps {
  student: Student;
  onAction?: (student: Student) => void;
}

export function StudentCard({ student, onAction }: StudentCardProps) {
  const [imageError, setImageError] = useState(false);
  const isTutor = student.role?.toUpperCase() === "TUTOR";

  return (
    <div className="w-full bg-surface hover:bg-surface-high transition-all duration-200 rounded-2xl p-3 sm:p-3.5 flex items-center justify-between shadow-sm border border-outline hover:border-outline-strong">
      {/* Left: Avatar & Name */}
      <div className="flex items-center gap-3.5 flex-1 min-w-0">
        <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-outline-strong bg-primary-container flex items-center justify-center">
          {student.avatarUrl && !imageError ? (
            // Avatar de URL externa arbitrária (upload/serviço de fotos): o next/image exigiria cadastrar
            // cada domínio em images.remotePatterns, e um thumb de 48px não afeta o LCP (mesmo padrão do ui/Avatar).
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={student.avatarUrl}
              alt={student.name}
              className="w-full h-full object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            // iniciais no lugar do ícone
            <span className="text-on-primary-container text-sm font-bold select-none">{getInitials(student.name)}</span>
          )}
        </div>

        {/* Student Name */}
        <span className="text-on-surface font-semibold text-sm sm:text-base truncate">
          {student.name}
        </span>
      </div>

      {/* Right: Tag with 'X' Action Icon (oculto para o tutor da sala) */}
      {!isTutor && (
        <button
          id={`btn-remover-aluno_${student.id}`}
          type="button"
          onClick={() => onAction?.(student)}
          aria-label={`Remover ou desvincular ${student.name}`}
          className="min-w-11 min-h-11 w-11 h-11 rounded-full bg-surface-high hover:bg-danger-container active:scale-95 flex items-center justify-center text-on-surface-variant hover:text-danger transition-all cursor-pointer shrink-0 ml-2"
        >
          <Delete size={18} strokeWidth={2.2} />
        </button>
      )}
    </div>
  );
}
