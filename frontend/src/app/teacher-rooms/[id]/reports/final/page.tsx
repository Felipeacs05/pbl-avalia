// src/app/teacher-rooms/[id]/reports/final/page.tsx
"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { ProblemDetailsHeader } from "../../../../../components/features/problem-details/ProblemDetailsHeader";
import { ClassReportPanel } from "../../../../../components/features/reports/ClassReportPanel";
import { ReportExportPanel } from "../../../../../components/features/reports/ReportExportPanel";
import { useRooms } from "../../../../../hooks/useRooms";
import { BottomTabBar } from "../../../../../components/features/navigation/BottomTabBar";

// Relatório final da sala (US20)
export default function ClassFinalReportPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = String(params.id);

  const { rooms } = useRooms();
  const room = rooms.find((r) => r.id === roomId);
  const disciplineTag = room
    ? room.semester?.trim()
      ? `${room.code} - ${room.semester.trim()}`
      : room.code
    : "...";

  return (
    <main className="w-full min-h-screen bg-bg font-sans flex flex-col lg:pl-[264px]">
      <BottomTabBar activeTab="teacher" desktopOnly />
      <ProblemDetailsHeader
        disciplineTag={disciplineTag}
        onBack={() => router.push(`/teacher-rooms/${roomId}/disciplines`)}
        onShare={() => {
          if (navigator.clipboard) navigator.clipboard.writeText(window.location.href);
        }}
      />
      <div className="flex-1 w-full max-w-6xl mx-auto px-5 md:px-6 pt-6 pb-10 flex flex-col gap-6">
        <ClassReportPanel roomId={roomId} />
        <ReportExportPanel scope={{ type: "class", roomId }} />
      </div>
    </main>
  );
}
