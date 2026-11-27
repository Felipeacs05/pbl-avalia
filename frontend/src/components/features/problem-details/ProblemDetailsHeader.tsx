// src/components/features/problem-details/ProblemDetailsHeader.tsx
"use client";

import React from "react";
import { ArrowLeft, Share2 } from "lucide-react";

interface ProblemDetailsHeaderProps {
  disciplineTag: string;
  onBack: () => void;
  onShare?: () => void;
}

export function ProblemDetailsHeader({
  disciplineTag,
  onBack,
  onShare,
}: ProblemDetailsHeaderProps) {
  return (
    <header className="bg-surface border-b border-outline px-5 py-3 sticky top-0 z-40 flex items-center justify-between w-full md:max-w-6xl md:mx-auto md:rounded-b-2xl md:border-x">
      <button
        onClick={onBack}
        type="button"
        className="min-w-11 min-h-11 w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-high transition-colors active:scale-95 cursor-pointer"
        aria-label="Go back"
      >
        <ArrowLeft size={20} className="text-on-surface" />
      </button>

      <span className="text-xs sm:text-sm font-semibold text-on-primary-container bg-primary-container px-4 py-1.5 rounded-xl select-none">
        {disciplineTag}
      </span>

      <button
        onClick={onShare}
        type="button"
        className="min-w-11 min-h-11 w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-high transition-colors active:scale-95 cursor-pointer"
        aria-label="Share"
      >
        <Share2 size={18} className="text-on-surface-variant" />
      </button>
    </header>
  );
}
