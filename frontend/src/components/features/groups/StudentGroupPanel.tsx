import React from "react";
import { useMyGroup } from "@/hooks/useMyGroup";
import { GroupCard } from "./GroupCard";

export function StudentGroupPanel({ roomId }: { roomId: string }) {
  const { group, isLoading } = useMyGroup(roomId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12 text-on-surface-variant font-medium">
        Carregando seu grupo...
      </div>
    );
  }

  if (!group) {
    return (
      <div className="p-8 text-center bg-surface rounded-[1.5rem] border border-outline shadow-xs max-w-xl mx-auto">
        <p className="text-on-surface-variant font-medium">Você ainda não está em nenhum grupo.</p>
        <p className="text-on-surface-variant text-xs mt-1">Aguarde o tutor da sala realizar a alocação dos membros.</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-on-surface tracking-tight">Meu Grupo</h2>
      <GroupCard group={group} canManage={false} />
    </div>
  );
}