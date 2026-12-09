// src/components/features/problem-details/ProblemDetailsHeader.tsx
"use client";

import React from "react";
import { ArrowLeft, Share2 } from "lucide-react";

interface HeaderBackButtonProps {
  onBack: () => void;
  ariaLabel?: string;
  className?: string;
}

export function HeaderBackButton({
  onBack,
  ariaLabel = "Voltar",
  className = "",
}: HeaderBackButtonProps) {
  return (
    <button
      onClick={onBack}
      type="button"
      className={`min-w-11 min-h-11 w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-high transition-colors active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
      aria-label={ariaLabel}
      title={ariaLabel}
    >
      <ArrowLeft size={20} className="text-on-surface" aria-hidden="true" />
    </button>
  );
}

interface ProblemDetailsHeaderProps {
  disciplineTag: string;
  onBack: () => void;
  onShare?: () => void;
  desktopShell?: boolean;
}

export function ProblemDetailsHeader({
  disciplineTag,
  onBack,
  onShare,
  desktopShell = false,
}: ProblemDetailsHeaderProps) {
  return (
    <header
      className={`bg-surface border-b border-outline px-5 py-3 sticky top-0 z-40 flex items-center justify-between w-full md:max-w-6xl md:mx-auto md:rounded-b-2xl md:border-x ${
        desktopShell
          ? "lg:max-w-none lg:mx-0 lg:rounded-none lg:border-x-0 lg:h-16 lg:px-6 lg:py-0 lg:justify-start lg:gap-3"
          : ""
      }`}
    >
      <HeaderBackButton onBack={onBack} />

      {disciplineTag && (
        <span
          className={`text-xs sm:text-sm font-semibold text-on-primary-container bg-primary-container px-4 py-1.5 rounded-xl select-none ${
            desktopShell
              ? "lg:rounded-lg lg:px-2.5 lg:py-[5px] lg:text-[13px] lg:font-bold lg:tracking-[0.04em]"
              : ""
          }`}
        >
          {disciplineTag}
        </span>
      )}

      {desktopShell && <div className="hidden lg:block lg:flex-1" aria-hidden="true" />}

      <button
        onClick={onShare}
        type="button"
        className={`min-w-11 min-h-11 w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-high transition-colors active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          desktopShell
            ? "lg:bg-primary-container lg:text-on-primary-container lg:hover:brightness-110"
            : ""
        }`}
        aria-label="Compartilhar"
        title="Compartilhar"
      >
        <Share2
          size={18}
          className={desktopShell ? "text-on-surface-variant lg:text-on-primary-container" : "text-on-surface-variant"}
          aria-hidden="true"
        />
      </button>
    </header>
  );
}
