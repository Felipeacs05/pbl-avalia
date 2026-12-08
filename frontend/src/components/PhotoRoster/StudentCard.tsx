// src/components/PhotoRoster/StudentCard.tsx
"use client";

import React, { useState } from "react";
import { Delete } from "lucide-react";
import { getInitials } from "../ui/Avatar"; 
import type { Student } from "../../types/student";
import { getLoggedUserProfile } from "../../services/authFetch";

interface StudentCardProps {
  student: Student;
  onAction?: (student: Student) => void;
}

export function StudentCard({ student, onAction }: StudentCardProps) {
  const [imageError, setImageError] = useState(false);
  const isTutor = student.role?.toUpperCase() === "TUTOR";
  const isMe = Boolean(student.id) && student.id === getLoggedUserProfile()?.id;

  return (
    <div className="w-full bg-surface hover:bg-surface-high transition-all duration-200 rounded-2xl lg:rounded-[20px] p-3 sm:p-3.5 lg:pt-8 lg:px-4 lg:pb-[22px] flex items-center justify-between lg:relative lg:flex-col lg:justify-start lg:text-center shadow-sm border border-outline hover:border-outline-strong">
      {/* Left: Avatar & Name */}
      <div className="flex items-center gap-3.5 flex-1 min-w-0 lg:flex-col lg:items-center lg:gap-4 lg:w-full">
        <div className="relative w-12 h-12 lg:w-20 lg:h-20 rounded-full overflow-hidden shrink-0 border-2 border-outline-strong bg-primary-container flex items-center justify-center">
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
            <span className="text-on-primary-container text-sm lg:text-[26px] font-bold select-none">{getInitials(student.name)}</span>
          )}
        </div>

        {/* Nome, com a indicação de quem é o professor e de quem é você */}
        <div className="min-w-0 flex flex-col lg:items-center gap-1">
          <span className="text-on-surface font-semibold text-sm sm:text-base lg:text-[15px] truncate lg:whitespace-normal lg:overflow-visible lg:text-clip lg:break-words lg:text-center lg:leading-snug">
            {student.name}
          </span>
          {(isTutor || isMe) && (
            <span className="flex flex-wrap gap-1.5 lg:justify-center">
              {isMe && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container">Você</span>
              )}
              {isTutor && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-surface-high text-on-surface-variant border border-outline">Professor</span>
              )}
            </span>
          )}
        </div>
      </div>

      {/* Right: Tag with 'X' Action Icon (oculto para o tutor da sala) */}
      {!isTutor && (
        <button
          id={`btn-remover-aluno_${student.id}`}
          type="button"
          onClick={() => onAction?.(student)}
          aria-label={`Remover ${student.name} da sala`}
          title={`Remover ${student.name} da sala`}
          className="min-w-11 min-h-11 w-11 h-11 rounded-full bg-surface-high lg:bg-transparent hover:bg-danger-container active:scale-95 flex items-center justify-center text-on-surface-variant hover:text-danger transition-all cursor-pointer shrink-0 ml-2 lg:ml-0 lg:absolute lg:top-2 lg:right-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Delete size={18} strokeWidth={2.2} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
