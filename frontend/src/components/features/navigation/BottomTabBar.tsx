"use client";

import React, { useEffect, useState } from "react";
import { Presentation, GraduationCap, User, Plus } from "lucide-react";
import { PrimaryButton } from "../../ui/PrimaryButton";
import { AvaliaMark } from "../../ui/AvaliaLogo";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authFetch, getLoggedUserProfile } from "../../../services/authFetch";
import { Avatar } from "../../ui/Avatar";
import { IS_TEST, USE_REAL_API } from "../../../services/apiMode";
import { getRoomHueBgClass } from "../../../utils/roomColor";
import type { Room } from "../../../types/room";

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
  const [currentPath, setCurrentPath] = useState("");
  const [sidebarRooms, setSidebarRooms] = useState<Room[]>([]);
  const [sidebarRole, setSidebarRole] = useState<"teacher" | "student">(
    isStudent ? "student" : "teacher"
  );
  const [footerUser, setFooterUser] = useState<{ name: string; photo?: string } | null>(null);

  // Nome e foto do rodapé do menu, lidos depois de montar (o servidor não tem o localStorage)
  useEffect(() => {
    const name = getLoggedUserProfile()?.name;
    if (!name) return;
    let photo: string | undefined;
    try {
      photo = JSON.parse(localStorage.getItem("user") ?? "{}")?.profilePictureUrl || undefined;
    } catch {}
    setFooterUser({ name, photo });
  }, []);

  const desktopProfile = (
    <span className="hidden lg:flex items-center gap-3 min-w-0">
      <Avatar name={footerUser?.name} src={footerUser?.photo} sizeClassName="w-9 h-9" />
      <span className="flex flex-col min-w-0 text-left leading-tight">
        <span className="text-[15px] font-semibold text-on-surface truncate">{footerUser?.name ?? "Perfil"}</span>
        <span className="text-xs font-medium text-on-surface-variant">Meu perfil</span>
      </span>
    </span>
  );

  useEffect(() => {
    if (IS_TEST || !USE_REAL_API || typeof window === "undefined") return;

    setCurrentPath(window.location.pathname);

    let resolvedRole: "teacher" | "student" = isStudent ? "student" : "teacher";
    if (isTeacher || isStudent) {
      try {
        sessionStorage.setItem("avalia:lastRole", resolvedRole);
      } catch {}
    } else {
      try {
        const last = sessionStorage.getItem("avalia:lastRole");
        if (last === "student" || last === "teacher") {
          resolvedRole = last;
        }
      } catch {}
    }

    let cancelled = false;
    const loadRooms = () => {
      if (!localStorage.getItem("token")) return;
      authFetch(`/api/v1/rooms?role=${resolvedRole}`, { method: "GET" })
        .then((res) => (res.ok ? (res.json() as Promise<Room[]>) : []))
        .then((data) => {
          if (!cancelled && Array.isArray(data)) {
            setSidebarRole(resolvedRole);
            setSidebarRooms(data);
          }
        })
        .catch(() => {});
    };

    loadRooms();
    const handlePopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener("avalia:rooms-changed", loadRooms);
    window.addEventListener("popstate", handlePopState);
    return () => {
      cancelled = true;
      window.removeEventListener("avalia:rooms-changed", loadRooms);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isTeacher, isStudent]);

  const visibilityClass = desktopOnly ? "hidden lg:flex" : "flex";
  const topPaddingClass = mobileActionPaddingClass ? `${mobileActionPaddingClass} lg:pt-4` : "pt-3 lg:pt-4";

  return (
    <nav
      aria-label="Navegação principal"
      className={`fixed bottom-0 left-0 right-0 lg:top-0 lg:right-auto lg:w-[264px] lg:h-dvh bg-surface/95 lg:bg-surface backdrop-blur-md lg:backdrop-blur-none border-t lg:border-t-0 lg:border-r border-outline ${topPaddingClass} pb-4 lg:pb-4 px-4 lg:px-3 z-50 ${visibilityClass} flex-col lg:gap-1.5 lg:justify-start`}
    >
      <div className="hidden lg:flex items-center gap-3 pt-2 px-5 pb-5 shrink-0">
        <div className="w-10 h-10 rounded-[11px] bg-brand text-on-brand flex items-center justify-center shrink-0">
          <AvaliaMark size={26} />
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

      <div className="grid grid-cols-3 text-center lg:flex lg:flex-col lg:gap-1.5 lg:text-left lg:flex-1 lg:min-h-0 lg:order-1">
        {isTeacher ? (
          <button
            type="button"
            aria-current="page"
            onClick={() => {
              if (typeof window !== "undefined" && window.location.pathname !== "/teacher-rooms") {
                router.push("/teacher-rooms");
              }
            }}
            className="min-h-11 lg:min-h-12 lg:h-12 lg:shrink-0 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3.5 lg:px-5 lg:py-0 lg:rounded-full lg:bg-primary-container text-on-primary-container cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <div className="w-16 h-8 lg:w-auto lg:h-auto bg-primary-container lg:bg-transparent rounded-full flex items-center justify-center mb-0.5 lg:mb-0">
              <Presentation size={18} className="lg:w-5 lg:h-5" aria-hidden="true" />
            </div>
            <span className="text-xs lg:text-[15px] font-bold">Professor</span>
          </button>
        ) : (
          <Link
            href="/teacher-rooms"
            className="min-h-11 lg:min-h-12 lg:h-12 lg:shrink-0 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3.5 lg:px-5 lg:py-0 lg:rounded-full text-on-surface-variant hover:text-on-surface lg:hover:bg-surface-high transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Presentation size={20} className="mb-1 lg:mb-0 shrink-0" aria-hidden="true" />
            <span className="text-xs lg:text-[15px] font-semibold lg:font-medium">Professor</span>
          </Link>
        )}

        {isStudent ? (
          <button
            type="button"
            aria-current="page"
            onClick={() => {
              if (typeof window !== "undefined" && window.location.pathname !== "/student-rooms") {
                router.push("/student-rooms");
              }
            }}
            className="min-h-11 lg:min-h-12 lg:h-12 lg:shrink-0 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3.5 lg:px-5 lg:py-0 lg:rounded-full lg:bg-primary-container text-on-primary-container cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <div className="w-16 h-8 lg:w-auto lg:h-auto bg-primary-container lg:bg-transparent rounded-full flex items-center justify-center mb-0.5 lg:mb-0">
              <GraduationCap size={18} className="lg:w-5 lg:h-5" aria-hidden="true" />
            </div>
            <span className="text-xs lg:text-[15px] font-bold">Aluno</span>
          </button>
        ) : (
          <Link
            href="/student-rooms"
            className="min-h-11 lg:min-h-12 lg:h-12 lg:shrink-0 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3.5 lg:px-5 lg:py-0 lg:rounded-full text-on-surface-variant hover:text-on-surface lg:hover:bg-surface-high transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <GraduationCap size={20} className="mb-1 lg:mb-0 shrink-0" aria-hidden="true" />
            <span className="text-xs lg:text-[15px] font-semibold lg:font-medium">Aluno</span>
          </Link>
        )}

        <div className="hidden lg:block h-px bg-outline mx-2 my-3 shrink-0" aria-hidden="true" />

        {sidebarRooms.length > 0 && (
          <div className="hidden lg:flex lg:flex-col lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-0.5">
            <span className="text-xs font-semibold text-on-surface-variant px-4 mb-2 shrink-0">
              Suas salas
            </span>
            <ul className="flex flex-col gap-1 list-none p-0 m-0">
              {sidebarRooms.map((room) => {
                const targetHref =
                  sidebarRole === "student"
                    ? `/student-rooms/${room.id}`
                    : `/teacher-rooms/${room.id}/disciplines`;
                const isRoomActive = Boolean(currentPath && currentPath.includes(room.id));
                const initial = (room.name?.trim().charAt(0) || "S").toUpperCase();
                return (
                  <li key={room.id}>
                    <Link
                      href={targetHref}
                      title={room.name}
                      aria-current={isRoomActive ? "page" : undefined}
                      className={`min-h-11 h-11 flex items-center gap-3 px-3.5 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                        isRoomActive
                          ? "bg-primary-container text-on-surface font-semibold"
                          : "text-on-surface-variant hover:text-on-surface hover:bg-surface-high font-medium"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-7 h-7 rounded-full ${getRoomHueBgClass(room.code || room.id)} text-on-room text-xs font-bold flex items-center justify-center shrink-0`}
                      >
                        {initial}
                      </span>
                      <span className="text-sm truncate">{room.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {isProfile ? (
          <button
            type="button"
            aria-current="page"
            className="min-h-11 lg:min-h-14 lg:h-14 lg:shrink-0 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3 lg:px-3.5 lg:py-0 lg:rounded-full lg:bg-primary-container text-on-primary-container cursor-pointer lg:mt-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <div className="w-16 h-8 lg:hidden bg-primary-container rounded-full flex items-center justify-center mb-0.5">
              <User size={18} aria-hidden="true" />
            </div>
            {desktopProfile}
            <span className="text-xs font-bold lg:hidden">Perfil</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => router.push("/profile")}
            className="min-h-11 lg:min-h-14 lg:h-14 lg:shrink-0 flex flex-col lg:flex-row items-center lg:justify-start justify-center lg:gap-3 lg:px-3.5 lg:py-0 lg:rounded-full text-on-surface-variant hover:text-on-surface lg:hover:bg-surface-high transition-colors cursor-pointer lg:mt-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <User size={20} className="mb-1 lg:hidden shrink-0" aria-hidden="true" />
            {desktopProfile}
            <span className="text-xs font-semibold lg:hidden">Perfil</span>
          </button>
        )}
      </div>
    </nav>
  );
}
