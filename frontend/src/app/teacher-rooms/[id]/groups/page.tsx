'use client';

import React from 'react';
import { TutorGroupsPanel } from '@/components/features/groups/TutorGroupsPanel';
import { ArrowLeft, Share2 } from 'lucide-react';
import { DisciplineTabBar } from '@/components/features/disciplines/DisciplineTabBar';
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
    <div className="min-h-screen bg-bg text-on-surface flex flex-col justify-between">
      {/* CABEÇALHO GLOBAL */}
      <header className="w-full bg-surface border-b border-outline sticky top-0 z-40 px-4 sm:px-6 py-3 flex items-center justify-between">
        <button 
          onClick={handleBackToDashboard}
          className="min-w-11 min-h-11 w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-high transition-colors active:scale-95 cursor-pointer text-on-surface"
          aria-label="Voltar para salas"
        >
          <ArrowLeft size={20} className="text-accent" />
        </button>

        <div className="bg-primary-container text-on-primary-container border border-outline/60 text-xs sm:text-sm font-semibold px-3.5 sm:px-4 py-1.5 rounded-xl tracking-wide">
          {isLoading ? "..." : room ? `${room.code}${room.semester ? ` - ${room.semester}` : ""}` : "Sala"}
        </div>

        <button 
          onClick={() => {
            if (navigator.clipboard) {
              navigator.clipboard.writeText(window.location.href);
            }
          }}
          className="min-w-11 min-h-11 w-11 h-11 rounded-full bg-surface-high border border-outline flex items-center justify-center hover:bg-primary-container transition-colors active:scale-95 cursor-pointer text-accent"
          aria-label="Compartilhar sala"
        >
          <Share2 size={18} />
        </button>
      </header>

      {/* ÁREA DE CONTEÚDO PRINCIPAL */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-32">
        <TutorGroupsPanel roomId={roomId} />
      </main>

      {/* BARRA DE NAVEGAÇÃO FIXA INFERIOR */}
      <DisciplineTabBar 
        activeTab="groups" 
        roomId={roomId}
        onTabChange={handleTabChange}
      />
    </div>
  );
}