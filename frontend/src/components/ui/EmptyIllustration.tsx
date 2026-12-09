// src/components/ui/EmptyIllustration.tsx
// Desenhos das telas vazias (guia de estilo do feedback de UI).
// Só para telas sem conteúdo, nunca em modal. Cores pelos tokens do tema, então funcionam no claro e no escuro.
import React from "react";

export type EmptyIllustrationVariant = "feedback" | "problems" | "session" | "report" | "rooms";

const LABELS: Record<EmptyIllustrationVariant, string> = {
  feedback: "Ilustração: balões de conversa vazios",
  problems: "Ilustração: folhas de problema vazias",
  session: "Ilustração: mesa de sessão com lugares vazios",
  report: "Ilustração: gráfico de notas vazio",
  rooms: "Ilustração: porta com código da sala",
};

const SHAPE = "var(--avalia-primary-container)";
const SHAPE_EDGE = "var(--avalia-outline-strong)";
const DASHED = "var(--avalia-on-surface-variant)";
const DETAIL = "var(--avalia-accent)";
const HIGHLIGHT = "var(--avalia-primary)";
const SURFACE = "var(--avalia-surface)";

function Drawing({ variant }: { variant: EmptyIllustrationVariant }) {
  switch (variant) {
    case "feedback":
      return (
        <>
          <rect x="8" y="10" width="78" height="46" rx="14" fill={SHAPE} stroke={SHAPE_EDGE} strokeWidth="2" />
          <path d="M24 56l-6 14 18-14" fill={SHAPE} stroke={SHAPE_EDGE} strokeWidth="2" strokeLinejoin="round" />
          <path d="M24 28h46M24 39h30" stroke={DETAIL} strokeWidth="4" strokeLinecap="round" opacity="0.55" />
          <rect x="54" y="40" width="70" height="40" rx="13" fill={SURFACE} stroke={DASHED} strokeOpacity="0.5" strokeWidth="2" strokeDasharray="5 5" />
          <circle cx="76" cy="60" r="3.5" fill={HIGHLIGHT} />
          <circle cx="89" cy="60" r="3.5" fill={HIGHLIGHT} opacity="0.7" />
          <circle cx="102" cy="60" r="3.5" fill={HIGHLIGHT} opacity="0.4" />
        </>
      );
    case "problems":
      return (
        <>
          <rect x="30" y="14" width="56" height="70" rx="8" fill={SURFACE} stroke={DASHED} strokeOpacity="0.5" strokeWidth="2" strokeDasharray="5 5" transform="rotate(-6 58 49)" />
          <rect x="44" y="10" width="56" height="70" rx="8" fill={SHAPE} stroke={SHAPE_EDGE} strokeWidth="2" />
          <path d="M56 28h32M56 39h24M56 50h28" stroke={DETAIL} strokeWidth="4" strokeLinecap="round" opacity="0.55" />
          <circle cx="100" cy="72" r="14" fill={HIGHLIGHT} />
          <path d="M100 65v14M93 72h14" stroke="var(--avalia-on-primary)" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case "session":
      return (
        <>
          <circle cx="66" cy="48" r="22" fill={SHAPE} stroke={SHAPE_EDGE} strokeWidth="2" />
          <g fill="var(--avalia-bg)" stroke={DASHED} strokeOpacity="0.5" strokeWidth="2" strokeDasharray="4 4">
            <circle cx="66" cy="12" r="9" />
            <circle cx="100" cy="30" r="9" />
            <circle cx="100" cy="68" r="9" />
            <circle cx="66" cy="86" r="9" />
            <circle cx="32" cy="68" r="9" />
            <circle cx="32" cy="30" r="9" />
          </g>
          <path d="M58 45h16M60 52h12" stroke={DETAIL} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        </>
      );
    case "report":
      return (
        <>
          <rect x="22" y="10" width="88" height="74" rx="10" fill={SHAPE} stroke={SHAPE_EDGE} strokeWidth="2" />
          <path d="M36 72h60" stroke={DASHED} strokeOpacity="0.5" strokeWidth="2" />
          <g fill={SURFACE} stroke={DASHED} strokeOpacity="0.5" strokeWidth="2" strokeDasharray="4 4">
            <rect x="40" y="48" width="12" height="24" rx="3" />
            <rect x="60" y="36" width="12" height="36" rx="3" />
            <rect x="80" y="26" width="12" height="46" rx="3" />
          </g>
          <circle cx="86" cy="18" r="4" fill={HIGHLIGHT} />
        </>
      );
    case "rooms":
      return (
        <>
          <rect x="40" y="8" width="52" height="80" rx="8" fill={SHAPE} stroke={SHAPE_EDGE} strokeWidth="2" />
          <circle cx="80" cy="50" r="3.5" fill={DETAIL} />
          <rect x="14" y="58" width="104" height="30" rx="10" fill={SURFACE} stroke={DASHED} strokeOpacity="0.5" strokeWidth="2" strokeDasharray="5 5" />
          <g fill={HIGHLIGHT}>
            <circle cx="36" cy="73" r="3.5" />
            <circle cx="48" cy="73" r="3.5" opacity="0.85" />
            <circle cx="60" cy="73" r="3.5" opacity="0.7" />
            <circle cx="72" cy="73" r="3.5" opacity="0.55" />
            <circle cx="84" cy="73" r="3.5" opacity="0.4" />
            <circle cx="96" cy="73" r="3.5" opacity="0.25" />
          </g>
        </>
      );
  }
}

interface EmptyIllustrationProps {
  variant: EmptyIllustrationVariant;
  className?: string;
}

export function EmptyIllustration({ variant, className = "" }: EmptyIllustrationProps) {
  return (
    <svg
      role="img"
      aria-label={LABELS[variant]}
      width="132"
      height="96"
      viewBox="0 0 132 96"
      className={`block shrink-0 ${className}`.trim()}
    >
      <Drawing variant={variant} />
    </svg>
  );
}
