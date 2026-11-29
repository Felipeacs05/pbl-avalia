// src/app/assessments/[assessmentId]/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { SelfAssessmentGrade } from "../../../components/features/grade-adjustment/SelfAssessmentGrade";
import { gradeAdjustmentService } from "../../../services/gradeAdjustmentService";
import type { SubmittedSelfAssessment } from "../../../types/gradeAdjustment";

export default function StudentAssessmentDetailsPage() {
  const params = useParams();
  const assessmentId = String(params.assessmentId ?? "");

  const [assessment, setAssessment] = useState<SubmittedSelfAssessment | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setIsLoading(true);
      const data = await gradeAdjustmentService.getAssessment(assessmentId);
      if (mounted) {
        setAssessment(data);
        setIsLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [assessmentId]);

  return (
    <main className="w-full min-h-screen bg-bg text-on-surface flex flex-col items-center justify-center px-5 py-8 font-sans">
      <div className="w-full max-w-md bg-surface rounded-[1.5rem] border border-outline p-6 shadow-sm flex flex-col gap-4">
        <h1 className="text-xl font-bold text-on-surface">
          Resultado da Autoavaliação
        </h1>

        {isLoading || !assessment ? (
          <p className="text-sm text-on-surface-variant">Carregando resultado...</p>
        ) : (
          <>
            <p className="text-sm font-medium text-on-surface-variant">
              Aluno: <span className="font-bold text-on-surface">{assessment.studentName}</span>
            </p>

            <div className="flex items-center justify-between bg-primary-container rounded-2xl p-4 border border-outline-strong/30">
              <span className="text-sm font-semibold text-accent">
                Nota Final:
              </span>
              <SelfAssessmentGrade
                score={assessment.score}
                modifiedByTutor={Boolean(
                  assessment.modifiedByTutor ?? assessment.ajustado_por_tutor
                )}
                ajustado_por_tutor={Boolean(
                  assessment.ajustado_por_tutor ?? assessment.modifiedByTutor
                )}
                originalGrade={assessment.originalGrade}
                nota_original={assessment.nota_original}
                justification={assessment.justification}
              />
            </div>

            {assessment.justification && (
              <div className="rounded-xl bg-warning-container border border-warning/40 p-3 text-xs text-on-warning-container">
                <p className="font-semibold mb-1">Justificativa do Tutor:</p>
                <p>{assessment.justification}</p>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
