import React from "react";
import { Room } from "../../../types/room";
import { IconButton } from "../../ui/IconButton";
import { Link2, Edit, Trash2, Copy } from "lucide-react";
import { getRoomHueBgClass } from "../../../utils/roomColor";

interface RoomCardProps {
  room: Room;
  onEnter?: () => void;
  onEdit?: () => void;
  onShare?: () => void;
  onCopyLink?: () => void;
  onCopyCode?: () => void;
  onDelete?: () => void;
}

export function RoomCard({ room, onEnter, onEdit, onShare, onCopyLink, onCopyCode, onDelete }: RoomCardProps) {
  const handleCopy = onCopyLink || onShare;
  const headerHue = getRoomHueBgClass(room.code || room.id);

  return (
    // INJEÇÃO TDD: Mudado de <div> para <li> com role="listitem"
    <li
      onClick={onEnter}
      role="listitem"
      className="bg-surface text-on-surface rounded-3xl lg:rounded-[20px] border border-outline overflow-hidden shadow-sm hover:border-outline-strong transition-all active:scale-[0.99] cursor-pointer list-none flex flex-col justify-between"
    >
      <div className={`${headerHue} text-on-room p-5 lg:px-6 lg:py-5 min-h-[104px] lg:min-h-[96px] flex flex-col justify-between lg:justify-end`}>
        <h2 className="text-xl font-bold leading-snug tracking-tight line-clamp-2">
          {room.name}
        </h2>
      </div>

      <div className="p-5 lg:px-6 lg:py-4 flex-1 flex flex-col justify-between gap-4 lg:gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 lg:flex-col lg:items-start lg:gap-2.5">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-on-surface-variant">Código da sala</span>
            <span className="inline-block w-fit bg-primary-container text-on-primary-container font-mono text-sm font-semibold px-3 py-1 lg:px-2.5 lg:py-[5px] rounded-xl lg:rounded-lg tracking-[0.08em] select-all">
              {room.code}
            </span>
          </div>
          {room.semester && (
            <span className="text-sm text-on-surface-variant font-medium">
              Semestre: {room.semester}
            </span>
          )}
        </div>

        <div className="pt-3 border-t border-outline flex justify-end items-center gap-2">
          {onCopyCode && (
            <IconButton
              desktopTonal
              aria-label="Copiar código"
              icon={<Copy size={18} />}
              onClick={(e) => {
                e.stopPropagation();
                onCopyCode();
              }}
            />
          )}
          {/* INJEÇÃO TDD: aria-label mudou de 'Compartilhar' para 'Copiar Link' */}
          <IconButton
            desktopTonal
            aria-label="Copiar Link"
            icon={<Link2 size={18} />}
            onClick={(e) => {
              e.stopPropagation();
              if (handleCopy) handleCopy();
            }}
          />
          <IconButton
            desktopTonal
            aria-label="Editar"
            icon={<Edit size={18} />}
            onClick={(e) => {
              e.stopPropagation();
              if (onEdit) onEdit();
            }}
          />
          {/* INJEÇÃO TDD: Botão de excluir adicionado para passar no teste */}
          <IconButton
            desktopTonal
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
