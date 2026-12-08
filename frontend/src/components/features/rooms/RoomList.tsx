"use client";

import { useRouter } from "next/navigation";
import { Room } from "../../../types/room";
import { RoomCard } from "./RoomCard";

interface RoomListProps {
    rooms: Room[];
    onEnter?: (room: Room) => void;
    onEdit?: (room: Room) => void;
    onShare?: (room: Room) => void;
    onCopyLink?: (room: Room) => void;
    onCopyCode?: (room: Room) => void;
    onDelete?: (room: Room) => void; 
}

export function RoomList({ rooms, onEnter, onEdit, onShare, onCopyLink, onCopyCode, onDelete }: RoomListProps) {
    const router = useRouter();
    const handleCopy = onCopyLink || onShare;

    const handleEnter = (room: Room) => {
        if (onEnter) {
            onEnter(room);
        } else {
            router.push(`/teacher-rooms/${room.id}/disciplines`);
        }
    };

    return (
    // INJEÇÃO TDD: Mudado de <div> para <ul>
    <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-5 lg:gap-6 m-0 p-0 list-none">
        {rooms.map((room) => (
        <RoomCard
            key={room.id}
            room={room}
            onEnter={() => handleEnter(room)}
            onEdit={() => onEdit && onEdit(room)}
            onCopyLink={() => handleCopy && handleCopy(room)}
            onShare={() => handleCopy && handleCopy(room)}
            onCopyCode={onCopyCode && (() => onCopyCode(room))}
            onDelete={() => onDelete && onDelete(room)}
        />
        ))}
    </ul>
    );
}