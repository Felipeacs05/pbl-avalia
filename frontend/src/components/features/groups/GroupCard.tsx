import React from "react";
import { Pencil, Trash2, UserPlus, UserMinus, Users } from "lucide-react";
import type { Group, Student } from "@/types/group";

interface GroupCardProps {
  group: Group;
  canManage?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onAddMember?: () => void;
  onRemoveMember?: (student: Student) => void;
}

export function GroupCard({
  group,
  canManage = true,
  onEdit,
  onDelete,
  onAddMember,
  onRemoveMember,
}: GroupCardProps) {
  return (
    <section 
      aria-label={group.name} 
      className="bg-surface border border-outline border-l-4 border-l-primary text-on-surface rounded-3xl p-5 md:p-6 shadow-sm transition-all hover:border-outline-strong flex flex-col justify-between"
    >
      <div>
        {/* CABEÇALHO DO CARD */}
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-outline">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center shrink-0">
              <Users size={16} className="text-on-primary-container" />
            </div>
            <h3 className="text-lg md:text-xl font-bold tracking-tight text-on-surface truncate">{group.name}</h3>
          </div>

          {canManage && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={onEdit}
                aria-label="Editar"
                className="min-w-11 min-h-11 w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-high rounded-xl transition-colors cursor-pointer"
                title="Editar grupo"
              >
                <Pencil size={18} />
              </button>
              <button
                onClick={onDelete}
                aria-label="Excluir"
                className="min-w-11 min-h-11 w-11 h-11 flex items-center justify-center text-danger hover:bg-danger-container rounded-xl transition-colors cursor-pointer"
                title="Excluir grupo"
              >
                <Trash2 size={18} />
              </button>
            </div>
          )}
        </div>

        {/* LISTAGEM DE MEMBROS */}
        <ul className="space-y-2 mb-5">
          {group.members.map((member) => (
            <li 
              key={member.id} 
              className="flex justify-between items-center bg-surface-high hover:bg-surface-highest border border-outline/60 px-3.5 py-2.5 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-full bg-primary-container text-on-primary-container font-semibold text-xs flex items-center justify-center uppercase shrink-0">
                  {member.name.charAt(0)}
                </div>
                <span className="text-sm font-medium text-on-surface truncate">{member.name}</span>
              </div>

              {canManage && (
                <button
                  onClick={() => onRemoveMember?.(member)}
                  aria-label={`Remover ${member.name}`}
                  className="min-w-9 min-h-9 w-9 h-9 flex items-center justify-center text-on-surface-variant hover:text-danger hover:bg-danger-container rounded-lg transition-colors cursor-pointer shrink-0"
                  title="Remover do grupo"
                >
                  <UserMinus size={16} />
                </button>
              )}
            </li>
          ))}

          {group.members.length === 0 && (
            <li className="text-center py-5 text-xs text-on-surface-variant bg-surface-high/60 rounded-xl border border-dashed border-outline list-none">
              Nenhum aluno vinculado a este grupo ainda.
            </li>
          )}
        </ul>
      </div>

      {/* BOTÃO ADICIONAR ALUNO */}
      {canManage && (
        <button
          onClick={onAddMember}
          aria-label="Adicionar aluno"
          className="w-full min-h-11 py-2.5 bg-primary-container hover:bg-primary text-on-primary-container hover:text-on-primary border border-outline-strong font-semibold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer mt-2"
        >
          <UserPlus size={16} />
          Adicionar aluno
        </button>
      )}
    </section>
  );
}