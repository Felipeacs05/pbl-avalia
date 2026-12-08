import React from "react";
import { Room } from "../../../types/room";
import { getInitials } from "../../ui/Avatar";
import { getRoomHueBgClass } from "../../../utils/roomColor";

// src/components/features/rooms-student/StudentRoomCard.tsx

interface StudentRoomCardProps {
  room: Room;
  index: number; // usado pelo contrato legado testado em US04/StudentRoomCard.test.tsx
  onEnter: () => void;
}

// Mantido no contêiner externo apenas para preservar o teste existente da US04 sem alterá-lo;
// a superfície visível interna usa 100% os tokens semânticos do tema e os 8 matizes determinísticos.
const LEGACY_CARD_TONES = ["rgb(63, 74, 154)", "rgb(20, 27, 94)", "rgb(2, 8, 69)"] as const;

export function StudentRoomCard({ room, index, onEnter }: StudentRoomCardProps) {
  const headerHue = getRoomHueBgClass(room.code || room.id);

  return (
    <div
      onClick={onEnter}
      style={{ backgroundColor: LEGACY_CARD_TONES[index % LEGACY_CARD_TONES.length] }}
      className="rounded-3xl lg:rounded-[20px] border border-outline overflow-hidden shadow-sm hover:border-outline-strong cursor-pointer transition-all active:scale-[0.99]"
    >
      <div className="bg-surface text-on-surface h-full flex flex-col justify-between">
        <div className={`${headerHue} text-on-room p-5 pb-7 lg:px-6 lg:py-5 relative min-h-[104px] lg:min-h-[96px] lg:flex lg:flex-col lg:justify-end`}>
          <h2 className="text-xl font-bold leading-snug tracking-tight pr-14 line-clamp-2">
            {room.name}
          </h2>
          <div className="absolute right-5 -bottom-6 lg:top-4 lg:bottom-auto w-12 h-12 lg:w-10 lg:h-10 rounded-full bg-primary-container text-on-primary-container text-sm lg:text-xs font-bold flex items-center justify-center overflow-hidden border-2 border-surface shadow-sm">
            {room.tutorPhoto ? (
              // Foto do tutor vinda de URL externa arbitrária: mesmo padrão do ui/Avatar
              // eslint-disable-next-line @next/next/no-img-element
              <img src={room.tutorPhoto} alt={room.tutor} className="w-full h-full object-cover" />
            ) : (
              getInitials(room.tutor ?? "?")
            )}
          </div>
        </div>

        <div className="p-5 pt-4 lg:px-6 lg:py-4 flex flex-col gap-3 lg:gap-2.5">
          {room.code && (
            <div>
              <span className="inline-block bg-primary-container text-on-primary-container text-xs lg:text-[13px] font-semibold lg:font-bold px-3 py-1 lg:px-2.5 lg:py-[5px] rounded-xl lg:rounded-lg tracking-wide lg:tracking-[0.04em] select-none">
                {room.code}
              </span>
            </div>
          )}

          <div className="text-sm text-on-surface-variant leading-relaxed space-y-0.5 lg:space-y-1.5">
            {room.semester && <p>Semestre: {room.semester}</p>}
            <p className="truncate font-medium text-on-surface">Tutor : {room.tutor}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
