// src/app/sessions/[sessionId]/roles/page.tsx

"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useSessionRoster } from "@/hooks/useSessionRoster";
import { SessionRolesPanel } from "@/components/features/session-roles/SessionRolesPanel";
import { toSessionRoleStudent } from "@/components/features/session-roles/sessionRoleOptions";

export default function SessionRolesPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = String(params.sessionId);
  const { roster, dateLabel, isLoading, error } = useSessionRoster(sessionId);

  return (
    <div className="w-full min-h-screen bg-bg text-on-surface flex flex-col font-sans">
      <header className="w-full bg-surface/80 backdrop-blur-md border-b border-outline/70 sticky top-0 z-40 px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Voltar"
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-high active:scale-95 transition-all"
        >
          <ArrowLeft size={22} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-on-surface leading-tight">Papéis da sessão</h1>
          {dateLabel && <p className="text-xs text-on-surface-variant">Dia {dateLabel}</p>}
        </div>
      </header>

      <main className="flex-1 w-full max-w-md md:max-w-2xl mx-auto px-4 py-5">
        {isLoading ? (
          <p className="py-20 text-center text-sm text-on-surface-variant animate-pulse">Carregando alunos da sessão...</p>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-danger/40 bg-danger-container p-4 text-center text-sm font-semibold text-on-danger-container">
            {error}
          </div>
        ) : roster ? (
          <SessionRolesPanel
            key={roster.id}
            sessionId={roster.id}
            students={roster.students.map(toSessionRoleStudent)}
          />
        ) : null}
      </main>
    </div>
  );
}
