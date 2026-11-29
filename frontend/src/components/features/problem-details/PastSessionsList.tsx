// src/components/features/problem-details/PastSessionsList.tsx
"use client";

import React from "react";
import { Calendar } from "lucide-react";
import type { Session } from "../../../types/problem";
import { SessionCard } from "./SessionCard";

interface PastSessionsListProps {
  sessions: Session[];
  onSelectSession?: (session: Session) => void;
  onEvaluateSession?: (sessionId: string) => void;
  onExportSession?: (session: Session) => void;
}

export function PastSessionsList({
  sessions,
  onSelectSession,
  onEvaluateSession,
  onExportSession,
}: PastSessionsListProps) {
  return (
    <section className="w-full">
      <h2 className="text-lg font-bold text-on-surface text-center md:text-left mb-4 lg:mb-3.5">
        Sessões Passadas
      </h2>

      {sessions.length === 0 ? (
        <div className="text-center py-12">
          <Calendar size={40} className="mx-auto text-on-surface-variant mb-3" />
          <p className="text-sm text-on-surface-variant">
            Nenhuma sessão registrada ainda.
          </p>
        </div>
      ) : (
        <div className="space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:grid-cols-1 lg:space-y-4 lg:gap-0">
          {sessions.map((session, index) => (
            <SessionCard
              key={session.id}
              session={session}
              index={index}
              onSelectSession={onSelectSession}
              onEvaluate={onEvaluateSession && (() => onEvaluateSession(session.id))}
              onExport={onExportSession && (() => onExportSession(session))}
            />
          ))}
        </div>
      )}
    </section>
  );
}
