// src/components/features/evaluations/EvaluationToggleCard.tsx
"use client";

import React from "react";

interface EvaluationToggleCardProps {
  id?: string;
  title: string;
  description: string;
  isChecked: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export function EvaluationToggleCard({
  id,
  title,
  description,
  isChecked,
  onToggle,
  disabled = false,
}: EvaluationToggleCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      id={id}
      aria-disabled={disabled}
      onClick={() => {
        // Desabilitado (ex.: durante o envio): o card não muda a seleção
        if (!disabled) onToggle();
      }}
      onKeyDown={(e) => {
        if (disabled) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle();
        }
      }}
      className={`w-full rounded-2xl border p-4 sm:p-5 flex items-center justify-between gap-4 transition-all duration-200 text-left select-none ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "cursor-pointer hover:border-outline-strong active:scale-[0.99]"
      } ${isChecked ? "bg-primary-container/50 border-accent" : "bg-surface-high border-outline"}`}
    >
      {/* Title & Description */}
      <div className="flex-1 pr-2">
        <h4 className="text-on-surface font-semibold text-base tracking-wide">
          {title}
        </h4>
        <p className="text-on-surface-variant text-xs sm:text-[13px] leading-relaxed mt-1">
          {description}
        </p>
      </div>

      {/* Switch Toggle */}
      <button
        type="button"
        role="switch"
        aria-checked={isChecked}
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-accent ${
          isChecked ? "bg-primary" : "bg-surface-highest border border-outline-strong"
        } ${disabled ? "cursor-not-allowed" : ""}`}
      >
        <span className="sr-only">{title}</span>
        <span
          className={`pointer-events-none inline-block h-6 w-6 transform rounded-full shadow-md transition duration-200 ease-in-out ${
            isChecked ? "translate-x-6 bg-on-primary" : "translate-x-0 bg-on-surface-variant"
          }`}
        />
      </button>
    </div>
  );
}
