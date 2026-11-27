// src/components/features/class-roster/ClassRosterPanel.tsx
"use client";

import React from "react";
import { useClassRoster } from "../../../hooks/useClassRoster";
import { ClassRosterGrid } from "./ClassRosterGrid";

export interface ClassRosterPanelProps {
  roomId: string;
}

export function ClassRosterPanel({ roomId }: ClassRosterPanelProps) {
  const { students, error } = useClassRoster(roomId);

  return (
    <div className="w-full">
      {error && (
        <div role="alert" className="p-4 mb-4 text-sm text-on-danger-container bg-danger-container rounded-2xl border border-danger/40">
          {error}
        </div>
      )}
      <ClassRosterGrid students={students} />
    </div>
  );
}

