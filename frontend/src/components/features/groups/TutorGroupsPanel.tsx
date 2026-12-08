import React, { useState } from "react";
import { useGroups } from "@/hooks/useGroups";
import { GroupList } from "./GroupList";
import { CreateGroupModal } from "./CreateGroupModal";
import { EditGroupModal } from "./EditGroupModal";
import { AddMemberModal } from "./AddMemberModal";
import { Toast } from "@/components/ui/Toast";
import { Plus } from "lucide-react";
import type { Group } from "@/types/group";

export function TutorGroupsPanel({ roomId }: { roomId: string }) {
  const {
    groups,
    availableStudents,
    isLoading,
    createGroup,
    updateGroup,
    deleteGroup,
    addMember,
    removeMember,
  } = useGroups(roomId);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [addingToGroup, setAddingToGroup] = useState<Group | null>(null);

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const handleCreateGroup = async (name: string) => {
    await createGroup(name);
    setToast({ message: "Grupo criado com sucesso!", type: "success" });
  };

  const handleUpdateGroup = async (name: string) => {
    if (!editingGroup) return;
    await updateGroup(editingGroup.id, name);
    setToast({ message: "Grupo atualizado com sucesso!", type: "success" });
  };

  const handleDeleteGroup = async (groupId: string) => {
    try {
      await deleteGroup(groupId);
      setToast({ message: "Grupo excluído com sucesso!", type: "success" });
    } catch {
      setToast({ message: "Erro ao excluir grupo.", type: "error" });
    }
  };

  const handleAddMember = async (studentId: string) => {
    if (!addingToGroup) return;
    await addMember(addingToGroup.id, studentId);
    setToast({ message: "Aluno adicionado com sucesso!", type: "success" });
  };

  const handleRemoveMember = async (groupId: string, studentId: string) => {
    try {
      await removeMember(groupId, studentId);
      setToast({ message: "Aluno removido com sucesso!", type: "success" });
    } catch {
      setToast({ message: "Erro ao remover aluno.", type: "error" });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12 text-on-surface-variant font-medium">
        Carregando grupos...
      </div>
    );
  }

  return (
    <div className="w-full">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* CABEÇALHO DOS GRUPOS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-on-surface tracking-tight">Grupos</h2>
          <p className="text-sm text-on-surface-variant mt-1">
            Organize os alunos da sala nos grupos tutoriais.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="min-h-11 bg-primary hover:bg-primary-hover text-on-primary px-5 py-2.5 rounded-full font-semibold text-sm shadow-sm transition-all flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Plus size={18} strokeWidth={2.5} />
          Criar grupo
        </button>
      </div>

      {/* LISTAGEM DE CARDS */}
      <GroupList
        groups={groups}
        canManage={true}
        onEdit={setEditingGroup}
        onDelete={(group) => handleDeleteGroup(group.id)}
        onAddMember={setAddingToGroup}
        onRemoveMember={(group, student) => handleRemoveMember(group.id, student.id)}
      />

      {isCreateOpen && (
        <CreateGroupModal
          onClose={() => setIsCreateOpen(false)}
          onSubmit={handleCreateGroup}
        />
      )}

      {editingGroup && (
        <EditGroupModal
          group={editingGroup}
          onClose={() => setEditingGroup(null)}
          onSubmit={handleUpdateGroup}
        />
      )}

      {addingToGroup && (
        <AddMemberModal
          students={availableStudents}
          onClose={() => setAddingToGroup(null)}
          onSubmit={handleAddMember}
        />
      )}
    </div>
  );
}
