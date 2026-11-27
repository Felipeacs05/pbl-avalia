import React from "react";
import { Room } from "../../../types/room";
import { IconButton } from "../../ui/IconButton";
import { Link2, Edit, Trash2 } from "lucide-react";
import { getRoomHueBgClass } from "../../../utils/roomColor";

interface RoomCardProps {
  room: Room;
  onEnter?: () => void;
  onEdit?: () => void;
  onShare?: () => void;
  onCopyLink?: () => void;
  onDelete?: () => void;
}

export function RoomCard({ room, onEnter, onEdit, onShare, onCopyLink, onDelete }: RoomCardProps) {
  const handleCopy = onCopyLink || onShare;
  const headerHue = getRoomHueBgClass(room.code || room.id);

  return (
    // INJEÇÃO TDD: Mudado de <div> para <li> com role="listitem"
    <li
      onClick={onEnter}
      role="listitem"
      className="bg-surface text-on-surface rounded-3xl border border-outline overflow-hidden shadow-sm hover:border-outline-strong transition-all active:scale-[0.99] cursor-pointer list-none flex flex-col justify-between"
    >
      <div className={`${headerHue} text-on-primary p-5 min-h-[104px] flex flex-col justify-between`}>
        <h2 className="text-xl font-bold leading-snug tracking-tight line-clamp-2">
          {room.name}
        </h2>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-block bg-primary-container text-on-primary-container text-xs font-semibold px-3 py-1 rounded-xl tracking-wide select-none">
            {room.code}
          </span>
          {room.semester && (
            <span className="text-sm text-on-surface-variant font-medium">
              Semestre: {room.semester}
            </span>
          )}
        </div>

        <div className="pt-3 border-t border-outline flex justify-end items-center gap-2">
          {/* INJEÇÃO TDD: aria-label mudou de 'Compartilhar' para 'Copiar Link' */}
          <IconButton
            aria-label="Copiar Link"
            icon={<Link2 size={18} />}
            onClick={(e) => {
              e.stopPropagation();
              if (handleCopy) handleCopy();
            }}
          />
          <IconButton
            aria-label="Editar"
            icon={<Edit size={18} />}
            onClick={(e) => {
              e.stopPropagation();
              if (onEdit) onEdit();
            }}
          />
          {/* INJEÇÃO TDD: Botão de excluir adicionado para passar no teste */}
          <IconButton
            aria-label="Excluir"
            icon={<Trash2 size={18} className="text-danger" />}
            onClick={(e) => {
              e.stopPropagation();
              if (onDelete) onDelete();
            }}
          />
        </div>
      </div>
    </li>
  );
}
