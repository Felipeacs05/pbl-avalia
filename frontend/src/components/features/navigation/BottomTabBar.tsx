import React from "react";
import { Presentation, GraduationCap, User, Plus } from "lucide-react";
import { PrimaryButton } from "../../ui/PrimaryButton";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface BottomTabBarProps {
  onCreateRoom?: () => void;
  activeTab?: "teacher" | "student" | "profile";
}

export function BottomTabBar({ onCreateRoom, activeTab = "teacher" }: BottomTabBarProps) {
  const isTeacher = activeTab === "teacher";
  const isStudent = activeTab === "student";
  const isProfile = activeTab === "profile";
  const router = useRouter();

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 left-0 right-0 lg:top-0 lg:right-auto lg:w-64 lg:h-screen bg-surface/95 backdrop-blur-md border-t lg:border-t-0 lg:border-r border-outline pt-3 pb-4 px-4 lg:py-6 lg:px-4 z-50 flex flex-col lg:justify-between"
    >
      <div className="hidden lg:flex items-center gap-3 px-2 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
          <GraduationCap size={20} aria-hidden="true" />
        </div>
        <span className="text-lg font-bold text-on-surface tracking-tight">Avalia</span>
      </div>

      {onCreateRoom && (
        <div className="mb-3 lg:mb-6 lg:order-2">
          <PrimaryButton icon={isStudent ? undefined : <Plus size={20} strokeWidth={2.5} />} onClick={onCreateRoom}>
            {isStudent ? "Entrar em sala" : "Criar nova sala"}
          </PrimaryButton>
        </div>
      )}

      <div className="grid grid-cols-3 text-center lg:flex lg:flex-col lg:gap-1.5 lg:text-left lg:flex-1 lg:order-1">
        {isTeacher ? (
          <button
            type="button"
            className="min-h-11 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3 lg:px-3 lg:py-2.5 lg:rounded-full lg:bg-primary-container text-on-primary-container cursor-pointer"
          >
            <div className="w-16 h-8 lg:w-auto lg:h-auto bg-primary-container lg:bg-transparent rounded-full flex items-center justify-center mb-0.5 lg:mb-0">
              <Presentation size={18} />
            </div>
            <span className="text-xs lg:text-sm font-bold">Professor</span>
          </button>
        ) : (
          <Link
            href="/teacher-rooms"
            className="min-h-11 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3 lg:px-3 lg:py-2.5 lg:rounded-full text-on-surface-variant hover:text-on-surface lg:hover:bg-surface-high transition-colors"
          >
            <Presentation size={20} className="mb-1 lg:mb-0 shrink-0" />
            <span className="text-xs lg:text-sm font-semibold">Professor</span>
          </Link>
        )}

        {isStudent ? (
          <button
            type="button"
            className="min-h-11 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3 lg:px-3 lg:py-2.5 lg:rounded-full lg:bg-primary-container text-on-primary-container cursor-pointer"
          >
            <div className="w-16 h-8 lg:w-auto lg:h-auto bg-primary-container lg:bg-transparent rounded-full flex items-center justify-center mb-0.5 lg:mb-0">
              <GraduationCap size={18} />
            </div>
            <span className="text-xs lg:text-sm font-bold">Aluno</span>
          </button>
        ) : (
          <Link
            href="/student-rooms"
            className="min-h-11 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3 lg:px-3 lg:py-2.5 lg:rounded-full text-on-surface-variant hover:text-on-surface lg:hover:bg-surface-high transition-colors"
          >
            <GraduationCap size={20} className="mb-1 lg:mb-0 shrink-0" />
            <span className="text-xs lg:text-sm font-semibold">Aluno</span>
          </Link>
        )}

        {isProfile ? (
          <button
            type="button"
            className="min-h-11 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3 lg:px-3 lg:py-2.5 lg:rounded-full lg:bg-primary-container text-on-primary-container cursor-pointer lg:mt-auto"
          >
            <div className="w-16 h-8 lg:w-auto lg:h-auto bg-primary-container lg:bg-transparent rounded-full flex items-center justify-center mb-0.5 lg:mb-0">
              <User size={18} />
            </div>
            <span className="text-xs lg:text-sm font-bold">Perfil</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => router.push("/profile")}
            className="min-h-11 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3 lg:px-3 lg:py-2.5 lg:rounded-full text-on-surface-variant hover:text-on-surface lg:hover:bg-surface-high transition-colors cursor-pointer lg:mt-auto"
          >
            <User size={20} className="mb-1 lg:mb-0 shrink-0" />
            <span className="text-xs lg:text-sm font-semibold">Perfil</span>
          </button>
        )}
      </div>
    </nav>
  );
}
