import React from "react";
import { Upload } from "lucide-react";

// src/components/features/disciplines/DisciplineHeader.tsx

interface DisciplineHeaderProps {
  name: string;
  description: string;
  onMessageClass?: () => void;
  bannerLgBgClass?: string;
}

export function DisciplineHeader({
  name,
  description,
  onMessageClass,
  bannerLgBgClass,
}: DisciplineHeaderProps) {
  const hasBanner = Boolean(bannerLgBgClass);

  return (
    <div
      className={`mb-6 w-full flex flex-col items-center text-center ${
        hasBanner
          ? `lg:rounded-3xl lg:px-8 lg:py-7 lg:min-h-[148px] lg:h-[148px] lg:items-start lg:justify-end lg:text-left ${bannerLgBgClass}`
          : ""
      }`}
    >
      {/* Discipline title */}
      <div
        className={`relative w-full flex items-center justify-center mb-2 ${
          hasBanner ? "lg:justify-start lg:mb-1.5" : ""
        }`}
      >
        <h1
          className={`text-2xl font-bold text-on-surface tracking-tight leading-tight text-center ${
            hasBanner ? "lg:text-[32px] lg:leading-[1.15] lg:text-on-primary lg:text-left" : ""
          }`}
        >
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
      <p
        className={`text-sm text-on-surface-variant leading-relaxed text-center max-w-2xl mx-auto mb-3 ${
          hasBanner ? "lg:text-[15px] lg:text-on-primary-subtle lg:text-left lg:mx-0 lg:mb-0 lg:max-w-3xl" : ""
        }`}
      >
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
