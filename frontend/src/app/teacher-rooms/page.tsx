"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useRooms } from "../../hooks/useRooms";
import { useCopyLink } from "../../hooks/useCopyLink";
import { RoomList } from "../../components/features/rooms/RoomList";
import { BottomTabBar } from "../../components/features/navigation/BottomTabBar";
import { CreateRoomModal } from "../../components/features/rooms/CreateRoomModal";
import { EditRoomModal } from "../../components/features/rooms/EditRoomModal"; // ← ADICIONAR IMPORT
import { Toast } from "../../components/ui/Toast";
import { EmptyIllustration } from "../../components/ui/EmptyIllustration";
import Link from "next/link";
import { ConfirmModal } from "../../components/ui/ConfirmModal"; 
import type { Room } from "../../types/room"; // ← ADICIONAR IMPORT

export default function Home() {
  const router = useRouter();
  const { rooms, isLoading, createRoom, updateRoom, deleteRoom } = useRooms('teacher');
  const { copyLink, toast: copyToast, clearToast } = useCopyLink();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false); // ← ADICIONAR
  const [editingRoom, setEditingRoom] = useState<Room | null>(null); // ← ADICIONAR
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null); // sala aguardando confirmação
  const [localToast, setLocalToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const activeToast = copyToast || localToast;

  const handleEnter = (room: Room) => {
    router.push(`/teacher-rooms/${room.id}/disciplines`);
  };

  const handleShare = async (code: string) => {
    await copyLink(`app/join/${code}`);
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setLocalToast({ message: "Código copiado!", type: "success" });
    } catch {
      setLocalToast({ message: "Erro ao copiar o código", type: "error" });
    }
  };

  const handleCreateRoom = async (name: string) => {
    try {
      await createRoom(name);
      setLocalToast({ message: "Sala criada com sucesso!", type: "success" });
      setIsCreateModalOpen(false);
    } catch {
      setLocalToast({
        message: "Falha ao criar a sala.",
        type: "error",
      });
    }
  };

  // ← ADICIONAR ESTAS FUNÇÕES
  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (newName: string) => {
    if (!editingRoom) return;
    try {
      await updateRoom(editingRoom.id, newName);
      setLocalToast({
        message: "Sala atualizada com sucesso!",
        type: "success",
      });
      setIsEditModalOpen(false);
      setEditingRoom(null);
    } catch {
      setLocalToast({
        message: "Falha ao atualizar a sala.",
        type: "error",
      });
    }
  };

  const handleDelete = async (room: Room) => {
    try {
      await deleteRoom(room.id);
      setLocalToast({
        message: "Sala deletada com sucesso!",
        type: "success",
      });
    } catch {
      setLocalToast({
        message: "Falha ao deletar a sala.",
        type: "error",
      });
    }
  };
  // ← FIM DAS FUNÇÕES NOVAS

  return (
    <main className="w-full min-h-screen bg-bg text-on-surface font-sans relative flex flex-col lg:pl-[264px]">
      <div className="flex-1 px-5 sm:px-8 pt-10 pb-40 lg:px-10 lg:py-8 overflow-y-auto w-full max-w-6xl lg:max-w-[1200px] mx-auto">
        {/* Aviso no fluxo da página, acima do título, para não cobri-lo */}
        {activeToast && (
          <Toast
            inline
            message={activeToast.message}
            type={activeToast.type}
            onClose={() => { setLocalToast(null); clearToast(); }}
          />
        )}

        <h1 className="text-2xl sm:text-3xl lg:text-[32px] lg:leading-[48px] font-bold text-center lg:text-left text-on-surface mb-2 tracking-tight lg:pr-56">
          Avalia - Suas Salas
        </h1>
        <p className="text-sm lg:text-[15px] text-on-surface-variant text-center lg:text-left mb-8 lg:mb-7 lg:pr-56">
          Salas em que você é tutor. Envie o código ou o link para os alunos entrarem.
        </p>

        {isLoading ? (
          <p className="mt-10 text-center text-sm text-on-surface-variant animate-pulse">
            Carregando salas...
          </p>
        ) : rooms.length === 0 ? (
          <section className="mt-6 flex flex-col items-center text-center gap-3 rounded-3xl border border-outline bg-surface px-6 py-10">
            <EmptyIllustration variant="rooms" />
            <h2 className="text-lg font-bold text-on-surface">Você ainda não tem salas</h2>
            <p className="text-sm text-on-surface-variant max-w-md leading-relaxed">
              Crie uma sala para cada grupo tutorial. Ela recebe um código e um link de convite para os alunos entrarem.
            </p>
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="mt-2 min-h-11 px-6 rounded-full bg-primary hover:brightness-110 text-on-primary font-semibold text-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Criar primeira sala
            </button>
            <p className="text-sm text-on-surface-variant">
              Vai participar como aluno?{" "}
              <Link href="/student-rooms" className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded">
                Entrar em uma sala
              </Link>
            </p>
          </section>
        ) : (
          <RoomList
            rooms={rooms}
            onEnter={handleEnter}
            onEdit={handleEdit} // ← MUDAR (era handleEdit(room.name), agora passa room)
            onShare={(room) => handleShare(room.code)}
            onCopyCode={(room) => handleCopyCode(room.code)}
            onDelete={setRoomToDelete} // abre a confirmação de exclusão
          />
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 flex flex-col">
        <BottomTabBar
          activeTab="teacher"
          onCreateRoom={() => setIsCreateModalOpen(true)}
        />
      </div>

      {isCreateModalOpen && (
        <CreateRoomModal
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateRoom}
        />
      )}

      {/* ← ADICIONAR MODAL DE EDIÇÃO */}
      {isEditModalOpen && editingRoom && (
        <EditRoomModal
          initialName={editingRoom.name}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleEditSubmit}
        />
      )}

      {/* confirmação antes de excluir a sala */}
      {roomToDelete && (
        <ConfirmModal
          title="Excluir sala"
          message={
            <>
              Tem certeza que deseja excluir a sala <strong>{roomToDelete.name}</strong> ({roomToDelete.code})?
              Essa ação não pode ser desfeita.
            </>
          }
          confirmLabel="Excluir"
          variant="danger"
          onConfirm={async () => {
            await handleDelete(roomToDelete); // handleDelete já mostra o toast de sucesso ou de erro
            setRoomToDelete(null);
          }}
          onClose={() => setRoomToDelete(null)}
        />
      )}
    </main>
  );
}