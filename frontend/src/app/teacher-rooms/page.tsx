"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRooms } from "../../hooks/useRooms";
import { useCopyLink } from "../../hooks/useCopyLink";
import { RoomList } from "../../components/features/rooms/RoomList";
import { BottomTabBar } from "../../components/features/navigation/BottomTabBar";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { CreateRoomModal } from "../../components/features/rooms/CreateRoomModal";
import { EditRoomModal } from "../../components/features/rooms/EditRoomModal"; // ← ADICIONAR IMPORT
import { Toast } from "../../components/ui/Toast";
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
      {activeToast && (
        <div className="absolute z-[70] w-full flex justify-center">
          <Toast
            message={activeToast.message}
            type={activeToast.type}
            onClose={() => { setLocalToast(null); clearToast(); }}
          />
        </div>
      )}

      <div className="flex-1 px-5 sm:px-8 pt-10 pb-40 lg:px-10 lg:py-8 overflow-y-auto w-full max-w-6xl lg:max-w-[1200px] mx-auto">
        <div className="mb-8 lg:mb-7 lg:flex lg:items-center lg:justify-between lg:gap-4">
          <h1 className="text-2xl sm:text-3xl lg:text-[32px] lg:leading-[1.15] font-bold text-center lg:text-left text-on-surface tracking-tight">
            Avalia - Suas Salas
          </h1>

          <div className="fixed bottom-[78px] left-4 right-4 z-[51] lg:static lg:w-auto">
            <PrimaryButton
              icon={<Plus size={20} strokeWidth={2.5} />}
              onClick={() => setIsCreateModalOpen(true)}
              className="lg:w-auto lg:h-12 lg:min-h-12 lg:py-0 lg:px-6 lg:rounded-full lg:text-[15px]"
            >
              Criar nova sala
            </PrimaryButton>
          </div>
        </div>

        {isLoading ? (
          <p className="mt-10 text-center text-sm text-on-surface-variant animate-pulse">
            Carregando salas...
          </p>
        ) : (
          <RoomList
            rooms={rooms}
            onEnter={handleEnter}
            onEdit={handleEdit} // ← MUDAR (era handleEdit(room.name), agora passa room)
            onShare={(room) => handleShare(room.code)}
            onDelete={setRoomToDelete} // abre a confirmação de exclusão
          />
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 flex flex-col">
        <BottomTabBar
          activeTab="teacher"
          mobileActionPaddingClass="pt-[68px]"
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