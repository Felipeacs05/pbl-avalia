'use client';

import React from "react";
import { BookOpen, Users, User, Plus } from "lucide-react";
import { PrimaryButton } from "../../ui/PrimaryButton";
import { useRouter } from "next/navigation";

interface DisciplineTabBarProps {
  activeTab: "subject" | "groups" | "people";
  roomId: string;
  onTabChange?: (tab: "subject" | "groups" | "people") => void;
  onNewProblem?: () => void;
  actionButton?: React.ReactNode;
}

export function DisciplineTabBar({
  activeTab,
  roomId,
  onTabChange,
  onNewProblem,
  actionButton,
}: DisciplineTabBarProps) {
  const router = useRouter();

  const handleTabClick = (tab: "subject" | "groups" | "people") => {
    if (onTabChange) {
      onTabChange(tab);
      return;
    }

    if (tab === "subject") {
      router.push(`/teacher-rooms/${roomId}/disciplines`);
    } else if (tab === "groups") {
      router.push(`/teacher-rooms/${roomId}/groups`);
    } else if (tab === "people") {
      router.push(`/teacher-rooms/${roomId}/disciplines?tab=people`);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-surface/95 backdrop-blur-md border-t border-outline pt-3 pb-3 px-4 sm:px-6 z-50">
      <div className="max-w-5xl mx-auto w-full">
        {actionButton ? (
          <div className="mb-2.5 w-full">{actionButton}</div>
        ) : onNewProblem ? (
          <div className="mb-2.5 w-full md:max-w-sm md:mx-auto">
            <PrimaryButton
              icon={<Plus size={20} strokeWidth={2.5} />}
              onClick={onNewProblem}
            >
              Novo Problema
            </PrimaryButton>
          </div>
        ) : null}

        <div className="grid grid-cols-3 text-center w-full max-w-lg mx-auto">
          {/* Aba Matéria */}
          <button
            onClick={() => handleTabClick("subject")}
            className={`min-h-11 flex flex-col items-center justify-center transition-colors cursor-pointer py-1 ${
              activeTab === "subject"
                ? "text-on-primary-container"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {activeTab === "subject" ? (
              <div className="w-16 h-8 bg-primary-container rounded-full flex items-center justify-center mb-0.5">
                <BookOpen size={18} />
              </div>
            ) : (
              <BookOpen size={20} className="mb-1" />
            )}
            <span
              className={`text-xs ${
                activeTab === "subject" ? "font-bold" : "font-semibold"
              }`}
            >
              Matéria
            </span>
          </button>

          {/* Aba Grupos */}
          <button
            onClick={() => handleTabClick("groups")}
            className={`min-h-11 flex flex-col items-center justify-center transition-colors cursor-pointer py-1 ${
              activeTab === "groups"
                ? "text-on-primary-container"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {activeTab === "groups" ? (
              <div className="w-16 h-8 bg-primary-container rounded-full flex items-center justify-center mb-0.5">
                <Users size={18} />
              </div>
            ) : (
              <Users size={20} className="mb-1" />
            )}
            <span
              className={`text-xs ${
                activeTab === "groups" ? "font-bold" : "font-semibold"
              }`}
            >
              Grupos
            </span>
          </button>

          {/* Aba Pessoas (Carômetro) */}
          <button
            onClick={() => handleTabClick("people")}
            className={`min-h-11 flex flex-col items-center justify-center transition-colors cursor-pointer py-1 ${
              activeTab === "people"
                ? "text-on-primary-container"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {activeTab === "people" ? (
              <div className="w-16 h-8 bg-primary-container rounded-full flex items-center justify-center mb-0.5">
                <User size={18} />
              </div>
            ) : (
              <User size={20} className="mb-1" />
            )}
            <span
              className={`text-xs ${
                activeTab === "people" ? "font-bold" : "font-semibold"
              }`}
            >
              Pessoas
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}