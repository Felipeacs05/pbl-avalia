import React from "react";
import { Presentation, GraduationCap, User, Plus } from "lucide-react";
import { PrimaryButton } from "../../ui/PrimaryButton";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface BottomTabBarProps {
  onCreateRoom?: () => void;
  activeTab?: "teacher" | "student" | "profile";
  desktopOnly?: boolean;
  mobileActionPaddingClass?: string;
}

export function BottomTabBar({
  onCreateRoom,
  activeTab = "teacher",
  desktopOnly = false,
  mobileActionPaddingClass,
}: BottomTabBarProps) {
  const isTeacher = activeTab === "teacher";
  const isStudent = activeTab === "student";
  const isProfile = activeTab === "profile";
  const router = useRouter();

  const visibilityClass = desktopOnly ? "hidden lg:flex" : "flex";
  const topPaddingClass = mobileActionPaddingClass ? `${mobileActionPaddingClass} lg:pt-4` : "pt-3 lg:pt-4";

  return (
    <nav
      aria-label="Navegação principal"
      className={`fixed bottom-0 left-0 right-0 lg:top-0 lg:right-auto lg:w-[264px] lg:h-dvh bg-surface/95 lg:bg-surface backdrop-blur-md lg:backdrop-blur-none border-t lg:border-t-0 lg:border-r border-outline ${topPaddingClass} pb-4 lg:pb-4 px-4 lg:px-3 z-50 ${visibilityClass} flex-col lg:gap-1.5 lg:justify-start`}
    >
      <div className="hidden lg:flex items-center gap-3 pt-2 px-5 pb-5">
        <div className="w-10 h-10 rounded-[11px] bg-primary text-on-primary flex items-center justify-center shrink-0">
          <GraduationCap size={22} aria-hidden="true" />
        </div>
        <span className="text-2xl font-bold leading-none text-on-surface tracking-tight">Avalia</span>
      </div>

      {onCreateRoom && (
        <div className="mb-3 lg:mb-0 lg:fixed lg:top-8 lg:left-[264px] lg:right-0 lg:px-10 lg:pointer-events-none lg:z-30">
          <div className="lg:max-w-[1120px] lg:mx-auto lg:flex lg:justify-end">
            <PrimaryButton
              icon={isStudent ? undefined : <Plus size={20} strokeWidth={2.5} />}
              onClick={onCreateRoom}
              className="lg:pointer-events-auto lg:w-auto lg:h-12 lg:min-h-12 lg:py-0 lg:px-6 lg:rounded-full lg:text-[15px]"
            >
              {isStudent ? "Entrar em sala" : "Criar nova sala"}
            </PrimaryButton>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 text-center lg:flex lg:flex-col lg:gap-1.5 lg:text-left lg:flex-1 lg:order-1">
        {isTeacher ? (
          <button
            type="button"
            aria-current="page"
            className="min-h-11 lg:min-h-12 lg:h-12 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3.5 lg:px-5 lg:py-0 lg:rounded-full lg:bg-primary-container text-on-primary-container cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <div className="w-16 h-8 lg:w-auto lg:h-auto bg-primary-container lg:bg-transparent rounded-full flex items-center justify-center mb-0.5 lg:mb-0">
              <Presentation size={18} className="lg:w-5 lg:h-5" aria-hidden="true" />
            </div>
            <span className="text-xs lg:text-[15px] font-bold">Professor</span>
          </button>
        ) : (
          <Link
            href="/teacher-rooms"
            className="min-h-11 lg:min-h-12 lg:h-12 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3.5 lg:px-5 lg:py-0 lg:rounded-full text-on-surface-variant hover:text-on-surface lg:hover:bg-surface-high transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Presentation size={20} className="mb-1 lg:mb-0 shrink-0" aria-hidden="true" />
            <span className="text-xs lg:text-[15px] font-semibold lg:font-medium">Professor</span>
          </Link>
        )}

        {isStudent ? (
          <button
            type="button"
            aria-current="page"
            className="min-h-11 lg:min-h-12 lg:h-12 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3.5 lg:px-5 lg:py-0 lg:rounded-full lg:bg-primary-container text-on-primary-container cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <div className="w-16 h-8 lg:w-auto lg:h-auto bg-primary-container lg:bg-transparent rounded-full flex items-center justify-center mb-0.5 lg:mb-0">
              <GraduationCap size={18} className="lg:w-5 lg:h-5" aria-hidden="true" />
            </div>
            <span className="text-xs lg:text-[15px] font-bold">Aluno</span>
          </button>
        ) : (
          <Link
            href="/student-rooms"
            className="min-h-11 lg:min-h-12 lg:h-12 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3.5 lg:px-5 lg:py-0 lg:rounded-full text-on-surface-variant hover:text-on-surface lg:hover:bg-surface-high transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <GraduationCap size={20} className="mb-1 lg:mb-0 shrink-0" aria-hidden="true" />
            <span className="text-xs lg:text-[15px] font-semibold lg:font-medium">Aluno</span>
          </Link>
        )}

        <div className="hidden lg:block h-px bg-outline mx-2 my-3" aria-hidden="true" />

        {isProfile ? (
          <button
            type="button"
            aria-current="page"
            className="min-h-11 lg:min-h-14 lg:h-14 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3 lg:px-3.5 lg:py-0 lg:rounded-full lg:bg-primary-container text-on-primary-container cursor-pointer lg:mt-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <div className="w-16 h-8 lg:hidden bg-primary-container rounded-full flex items-center justify-center mb-0.5">
              <User size={18} aria-hidden="true" />
            </div>
            <span
              aria-hidden="true"
              className="hidden lg:flex w-9 h-9 rounded-full bg-primary text-on-primary items-center justify-center shrink-0"
            >
              <User size={18} aria-hidden="true" />
            </span>
            <span className="text-xs lg:text-[15px] font-bold">Perfil</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => router.push("/profile")}
            className="min-h-11 lg:min-h-14 lg:h-14 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3 lg:px-3.5 lg:py-0 lg:rounded-full text-on-surface-variant hover:text-on-surface lg:hover:bg-surface-high transition-colors cursor-pointer lg:mt-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <User size={20} className="mb-1 lg:hidden shrink-0" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="hidden lg:flex w-9 h-9 rounded-full bg-primary text-on-primary items-center justify-center shrink-0"
            >
              <User size={18} aria-hidden="true" />
            </span>
            <span className="text-xs lg:text-[15px] font-semibold lg:font-medium">Perfil</span>
          </button>
        )}
      </div>
    </nav>
  );
}
