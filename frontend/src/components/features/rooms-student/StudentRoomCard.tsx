import React from "react";
import { Room } from "../../../types/room";
import { getInitials } from "../../ui/Avatar";
import { getRoomHueBgClass } from "../../../utils/roomColor";

// src/components/features/rooms-student/StudentRoomCard.tsx

interface StudentRoomCardProps {
  room: Room;
  index: number; // mantido por compatibilidade de props
  onEnter: () => void;
}

export function StudentRoomCard({ room, onEnter }: StudentRoomCardProps) {
  const headerHue = getRoomHueBgClass(room.code || room.id);

  return (
    <div
      onClick={onEnter}
      className="bg-surface text-on-surface rounded-3xl border border-outline overflow-hidden shadow-sm hover:border-outline-strong cursor-pointer transition-all active:scale-[0.99] flex flex-col justify-between"
    >
      <div className={`${headerHue} text-on-primary p-5 pb-7 relative min-h-[104px]`}>
        <h2 className="text-xl font-bold leading-snug tracking-tight pr-14 line-clamp-2">
          {room.name}
        </h2>
        <div className="absolute right-5 -bottom-6 w-12 h-12 rounded-full bg-primary-container text-on-primary-container text-sm font-bold flex items-center justify-center overflow-hidden border-2 border-surface shadow-sm">
          {room.tutorPhoto ? (
            // Foto do tutor vinda de URL externa arbitrária: mesmo padrão do ui/Avatar
            // eslint-disable-next-line @next/next/no-img-element
            <img src={room.tutorPhoto} alt={room.tutor} className="w-full h-full object-cover" />
          ) : (
            getInitials(room.tutor ?? "?")
          )}
        </div>
      </div>

      <div className="p-5 pt-4 flex flex-col gap-3">
        <div>
          <span className="inline-block bg-primary-container text-on-primary-container text-xs font-semibold px-3 py-1 rounded-xl tracking-wide select-none">
            {room.code}
          </span>
        </div>

        <div className="text-sm text-on-surface-variant leading-relaxed space-y-0.5">
          <p>
            <span className="font-medium">Semestre:</span>{" "}
            <span className="text-on-surface">{room.semester || "—"}</span>
          </p>
          <p className="truncate">
            <span className="font-medium">Tutor :</span>{" "}
            <span className="font-semibold text-on-surface">{room.tutor}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
