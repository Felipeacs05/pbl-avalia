'use client';

import React from 'react';
import { TutorGroupsPanel } from '@/components/features/groups/TutorGroupsPanel';
import { ArrowLeft, Share2 } from 'lucide-react';
import { DisciplineTabBar } from '@/components/features/disciplines/DisciplineTabBar';
import { BottomTabBar } from '@/components/features/navigation/BottomTabBar';
import { useParams, useRouter } from 'next/navigation';
import { useRooms } from '@/hooks/useRooms';

export default function GroupManagementPage() {
  const router = useRouter();
  const params = useParams();
  const roomId = String(params.id);
  const { rooms, isLoading } = useRooms();
  const room = rooms.find((r) => r.id === roomId);

  const handleBackToDashboard = () => {
    router.push("/teacher-rooms");
  };

  const handleTabChange = (tab: "subject" | "groups" | "people") => {
    if (tab === "subject") {
      router.push(`/teacher-rooms/${roomId}/disciplines`);
    } else if (tab === "groups") {
      // Permanece na tela atual
      return;
    } else if (tab === "people") {
      router.push(`/teacher-rooms/${roomId}/disciplines?tab=people`);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-on-surface flex flex-col lg:pl-[264px]">
      {/* CABEÇALHO GLOBAL */}
      <header className="w-full bg-surface border-b border-outline sticky top-0 z-40 px-4 sm:px-6 lg:px-10 py-3 lg:py-0 lg:h-16 flex items-center justify-between lg:justify-start lg:gap-3">
        <button 
          onClick={handleBackToDashboard}
          className="min-w-11 min-h-11 w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-high transition-colors active:scale-95 cursor-pointer text-on-surface"
          aria-label="Voltar para salas"
        >
          <ArrowLeft size={20} className="text-accent lg:text-on-surface" />
        </button>

        <div className="bg-primary-container text-on-primary-container border border-outline/60 text-xs sm:text-sm font-semibold px-3.5 sm:px-4 py-1.5 rounded-xl lg:rounded-lg tracking-wide">
          {isLoading ? "..." : room ? `${room.code}${room.semester ? ` - ${room.semester}` : ""}` : "Sala"}
        </div>

        <button 
          onClick={() => {
            if (navigator.clipboard) {
              navigator.clipboard.writeText(window.location.href);
            }
          }}
          className="min-w-11 min-h-11 w-11 h-11 rounded-full bg-surface-high lg:bg-primary-container border border-outline flex items-center justify-center hover:bg-primary-container transition-colors active:scale-95 cursor-pointer text-accent lg:text-on-primary-container lg:ml-auto"
          aria-label="Compartilhar sala"
        >
          <Share2 size={18} />
        </button>
      </header>

      {/* ABAS (No desktop: barra superior abaixo do header; no mobile: barra fixa inferior) */}
      <DisciplineTabBar 
        activeTab="groups" 
        roomId={roomId}
        onTabChange={handleTabChange}
        desktopMode="top-tabs"
      />

      {/* ÁREA DE CONTEÚDO PRINCIPAL */}
      <main className="flex-1 w-full max-w-5xl lg:max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-8 pb-32 lg:pb-12">
        <TutorGroupsPanel roomId={roomId} />
      </main>

      <BottomTabBar activeTab="teacher" desktopOnly />
    </div>
  );
}