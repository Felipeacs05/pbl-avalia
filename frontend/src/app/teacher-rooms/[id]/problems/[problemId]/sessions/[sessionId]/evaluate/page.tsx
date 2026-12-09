// src/app/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]/evaluate/page.tsx
"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { EvaluationSessionView } from "@/components/features/attendance/EvaluationSessionView";
import { CriteriaPresetPage } from "@/components/features/performance-tables/CriteriaPresetPage";
import type { SessionStudent } from "@/types/attendance";
import { BottomTabBar } from "@/components/features/navigation/BottomTabBar";

export default function SessionEvaluationPage() {
  const params = useParams();
  const router = useRouter();

  const roomId = String(params.id);
  const problemId = String(params.problemId);
  const sessionId = String(params.sessionId);

  const [isEditingPreset, setIsEditingPreset] = React.useState(false);

  const handleBack = () => {
    router.push(`/teacher-rooms/${roomId}/problems/${problemId}/sessions/${sessionId}`);
  };

  const handleCloseSession = () => {
    router.push(`/teacher-rooms/${roomId}/problems/${problemId}`);
  };

  const handleConfigureEvaluation = (student: SessionStudent) => {
    router.push(
      `/teacher-rooms/${roomId}/problems/${problemId}/sessions/${sessionId}/evaluate/${student.id}`
    );
  };

  if (isEditingPreset) {
    return (
      <div className="lg:pl-[264px]">
        <BottomTabBar activeTab="teacher" desktopOnly />
        <CriteriaPresetPage
          roomId={roomId}
          presetId={problemId}
          onBack={() => setIsEditingPreset(false)}
          onSaved={() => setIsEditingPreset(false)}
        />
      </div>
    );
  }

  return (
    <div className="lg:pl-[264px]">
      <BottomTabBar activeTab="teacher" desktopOnly />
      <EvaluationSessionView
        roomId={roomId}
        problemId={problemId}
        sessionId={sessionId}
        onBack={handleBack}
        onCloseSession={handleCloseSession}
        onConfigureEvaluation={handleConfigureEvaluation}
        onEditPreset={() => setIsEditingPreset(true)}
      />
    </div>
  );
}
