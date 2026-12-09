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
  desktopMode?: "top-tabs";
  mobileActionPaddingClass?: string;
}

export function DisciplineTabBar({
  activeTab,
  roomId,
  onTabChange,
  onNewProblem,
  actionButton,
  desktopMode,
  mobileActionPaddingClass,
}: DisciplineTabBarProps) {
  const router = useRouter();
  const isTopTabs = desktopMode === "top-tabs";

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

  const navTopPadding = mobileActionPaddingClass
    ? `${mobileActionPaddingClass} ${isTopTabs ? "lg:pt-0" : ""}`
    : isTopTabs
      ? "pt-3 lg:pt-0"
      : "pt-3";

  return (
    <nav
      aria-label="Abas da turma"
      className={`fixed bottom-0 left-0 right-0 bg-surface/95 backdrop-blur-md border-t border-outline ${navTopPadding} pb-3 px-4 sm:px-6 z-50 ${
        isTopTabs
          ? "lg:static lg:bottom-auto lg:left-auto lg:right-auto lg:bg-surface lg:backdrop-blur-none lg:border-t-0 lg:border-b lg:border-outline lg:pb-0 lg:px-6 lg:z-30"
          : ""
      }`}
    >
      <div className={`max-w-5xl mx-auto w-full ${isTopTabs ? "lg:max-w-none lg:mx-0 lg:flex lg:items-center lg:justify-between" : ""}`}>
        {actionButton ? (
          <div className={`mb-2.5 w-full ${isTopTabs ? "lg:hidden" : ""}`}>{actionButton}</div>
        ) : onNewProblem ? (
          <div
            className={`mb-2.5 w-full md:max-w-sm md:mx-auto ${
              isTopTabs
                ? "lg:order-2 lg:mb-0 lg:w-auto lg:max-w-none lg:mx-0 xl:absolute xl:top-[316px] xl:left-[264px] xl:right-0 xl:px-10 xl:pointer-events-none xl:z-20"
                : ""
            }`}
          >
            <div className={isTopTabs ? "xl:max-w-[1120px] xl:mx-auto xl:flex xl:justify-end" : ""}>
              <PrimaryButton
                icon={<Plus size={20} strokeWidth={2.5} />}
                onClick={onNewProblem}
                className={
                  isTopTabs
                    ? "lg:w-auto lg:min-h-11 lg:h-11 lg:py-0 lg:px-5 lg:rounded-full lg:text-sm xl:pointer-events-auto xl:w-[340px] xl:h-12 xl:min-h-12 xl:px-6 xl:text-[15px]"
                    : ""
                }
              >
                Novo problema
              </PrimaryButton>
            </div>
          </div>
        ) : null}

        <div
          className={`grid grid-cols-3 text-center w-full max-w-lg mx-auto ${
            isTopTabs ? "lg:flex lg:items-center lg:gap-1 lg:max-w-none lg:mx-0 lg:text-left" : ""
          }`}
        >
          {/* Aba Problemas */}
          <button
            type="button"
            aria-current={activeTab === "subject" ? "page" : undefined}
            onClick={() => handleTabClick("subject")}
            className={`min-h-11 flex flex-col items-center justify-center transition-colors cursor-pointer py-1 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent ${
              activeTab === "subject"
                ? "text-on-primary-container"
                : "text-on-surface-variant hover:text-on-surface"
            } ${
              isTopTabs
                ? `lg:h-12 lg:min-h-12 lg:px-5 lg:py-0 lg:flex-row lg:border-b-[3px] ${
                    activeTab === "subject"
                      ? "lg:border-accent lg:text-on-primary-container"
                      : "lg:border-transparent lg:text-on-surface-variant lg:hover:text-on-surface"
                  }`
                : ""
            }`}
          >
            {activeTab === "subject" ? (
              <div
                className={`w-16 h-8 bg-primary-container rounded-full flex items-center justify-center mb-0.5 ${
                  isTopTabs ? "lg:hidden" : ""
                }`}
              >
                <BookOpen size={18} aria-hidden="true" />
              </div>
            ) : (
              <BookOpen
                size={20}
                className={`mb-1 ${isTopTabs ? "lg:hidden" : ""}`}
                aria-hidden="true"
              />
            )}
            <span
              className={`text-xs ${
                activeTab === "subject" ? "font-bold" : "font-semibold"
              } ${
                isTopTabs
                  ? activeTab === "subject"
                    ? "lg:text-[15px] lg:font-bold"
                    : "lg:text-[15px] lg:font-medium"
                  : ""
              }`}
            >
              Problemas
            </span>
          </button>

          {/* Aba Grupos */}
          <button
            type="button"
            aria-current={activeTab === "groups" ? "page" : undefined}
            onClick={() => handleTabClick("groups")}
            className={`min-h-11 flex flex-col items-center justify-center transition-colors cursor-pointer py-1 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent ${
              activeTab === "groups"
                ? "text-on-primary-container"
                : "text-on-surface-variant hover:text-on-surface"
            } ${
              isTopTabs
                ? `lg:h-12 lg:min-h-12 lg:px-5 lg:py-0 lg:flex-row lg:border-b-[3px] ${
                    activeTab === "groups"
                      ? "lg:border-accent lg:text-on-primary-container"
                      : "lg:border-transparent lg:text-on-surface-variant lg:hover:text-on-surface"
                  }`
                : ""
            }`}
          >
            {activeTab === "groups" ? (
              <div
                className={`w-16 h-8 bg-primary-container rounded-full flex items-center justify-center mb-0.5 ${
                  isTopTabs ? "lg:hidden" : ""
                }`}
              >
                <Users size={18} aria-hidden="true" />
              </div>
            ) : (
              <Users
                size={20}
                className={`mb-1 ${isTopTabs ? "lg:hidden" : ""}`}
                aria-hidden="true"
              />
            )}
            <span
              className={`text-xs ${
                activeTab === "groups" ? "font-bold" : "font-semibold"
              } ${
                isTopTabs
                  ? activeTab === "groups"
                    ? "lg:text-[15px] lg:font-bold"
                    : "lg:text-[15px] lg:font-medium"
                  : ""
              }`}
            >
              Grupos
            </span>
          </button>

          {/* Aba Pessoas (Carômetro) */}
          <button
            type="button"
            aria-current={activeTab === "people" ? "page" : undefined}
            onClick={() => handleTabClick("people")}
            className={`min-h-11 flex flex-col items-center justify-center transition-colors cursor-pointer py-1 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent ${
              activeTab === "people"
                ? "text-on-primary-container"
                : "text-on-surface-variant hover:text-on-surface"
            } ${
              isTopTabs
                ? `lg:h-12 lg:min-h-12 lg:px-5 lg:py-0 lg:flex-row lg:border-b-[3px] ${
                    activeTab === "people"
                      ? "lg:border-accent lg:text-on-primary-container"
                      : "lg:border-transparent lg:text-on-surface-variant lg:hover:text-on-surface"
                  }`
                : ""
            }`}
          >
            {activeTab === "people" ? (
              <div
                className={`w-16 h-8 bg-primary-container rounded-full flex items-center justify-center mb-0.5 ${
                  isTopTabs ? "lg:hidden" : ""
                }`}
              >
                <User size={18} aria-hidden="true" />
              </div>
            ) : (
              <User
                size={20}
                className={`mb-1 ${isTopTabs ? "lg:hidden" : ""}`}
                aria-hidden="true"
              />
            )}
            <span
              className={`text-xs ${
                activeTab === "people" ? "font-bold" : "font-semibold"
              } ${
                isTopTabs
                  ? activeTab === "people"
                    ? "lg:text-[15px] lg:font-bold"
                    : "lg:text-[15px] lg:font-medium"
                  : ""
              }`}
            >
              Pessoas
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
}
