// src/utils/roomColor.ts
// Função pura de apresentação (Zona VERDE COM RESSALVA): mapeia o código da disciplina
// de forma determinística para um dos 8 matizes fechados definidos em globals.css.

export const ROOM_HUE_COUNT = 8;

const ROOM_HUE_BG_CLASSES = [
  "bg-room-0",
  "bg-room-1",
  "bg-room-2",
  "bg-room-3",
  "bg-room-4",
  "bg-room-5",
  "bg-room-6",
  "bg-room-7",
] as const;

export function getRoomHueIndex(key: string): number {
  const normalized = (key || "").trim().toUpperCase();
  if (!normalized) return 0;
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % ROOM_HUE_COUNT;
}

const ROOM_HUE_LG_BG_CLASSES = [
  "lg:bg-room-0",
  "lg:bg-room-1",
  "lg:bg-room-2",
  "lg:bg-room-3",
  "lg:bg-room-4",
  "lg:bg-room-5",
  "lg:bg-room-6",
  "lg:bg-room-7",
] as const;

export function getRoomHueBgClass(codeOrId: string): string {
  return ROOM_HUE_BG_CLASSES[getRoomHueIndex(codeOrId)];
}

export function getRoomHueLgBgClass(codeOrId: string): string {
  return ROOM_HUE_LG_BG_CLASSES[getRoomHueIndex(codeOrId)];
}
