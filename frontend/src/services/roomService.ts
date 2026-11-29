import type { Room } from "../types/room";
import { roomsMock } from "../mocks/rooms.mock";
import { USE_REAL_API } from "./apiMode";
import { authFetch } from "./authFetch";

function notifyRoomsChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("avalia:rooms-changed"));
  }
}

export const roomService = {
  fetchRooms: async (): Promise<Room[]> => {
    if (!USE_REAL_API) return [...roomsMock];
    const response = await authFetch("/api/v1/rooms", { method: "GET" });
    if (!response.ok) throw new Error("Failed to fetch rooms");
    return response.json();
  },

  createRoom: async (name: string): Promise<Partial<Room>> => {
    if (!USE_REAL_API) {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      const newRoom: Room = {
        id: String(Date.now()),
        name,
        code,
        joinLink: `app/join/${code}`,
        semester: "2026.2",
      };
      roomsMock.push(newRoom);
      return newRoom;
    }
    const response = await authFetch("/api/v1/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!response.ok) {
      throw new Error("Falha ao criar a sala.");
    }
    const created = await response.json();
    notifyRoomsChanged();
    return created;
  },

  updateRoom: async (roomId: string, name: string): Promise<void> => {
    if (!USE_REAL_API) {
      const room = roomsMock.find((r) => r.id === roomId);
      if (room) room.name = name;
      return;
    }
    const response = await authFetch(`/api/v1/rooms/${roomId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!response.ok) {
      throw new Error("Falha ao atualizar a sala.");
    }
    notifyRoomsChanged();
  },

  deleteRoom: async (roomId: string): Promise<void> => {
    if (!USE_REAL_API) {
      const index = roomsMock.findIndex((r) => r.id === roomId);
      if (index > -1) roomsMock.splice(index, 1);
      return;
    }
    const response = await authFetch(`/api/v1/rooms/${roomId}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error("Falha ao excluir a sala.");
    }
    notifyRoomsChanged();
  },

  joinRoom: async (accessCode: string): Promise<Room> => {
    const response = await authFetch("/api/v1/rooms/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessCode: accessCode.trim().toUpperCase() }),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw { response: { status: response.status, data: errorData } };
    }
    const joined = await response.json();
    notifyRoomsChanged();
    return joined;
  },

  leaveRoom: async (roomId: string): Promise<void> => {
    if (!USE_REAL_API) {
      const index = roomsMock.findIndex((r) => r.id === roomId);
      if (index > -1) roomsMock.splice(index, 1);
      return;
    }

    let response: Response;
    try {
      response = await authFetch(`/api/v1/rooms/${roomId}/leave`, {
        method: "POST",
      });
    } catch {
      throw { status: 0, message: "Sem conexão com o servidor. Tente novamente." };
    }

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      const fallback =
        response.status === 401
          ? "Sua sessão expirou. Entre novamente."
          : "Não foi possível sair da sala. Tente novamente.";
      const message =
        typeof body?.message === "string" && body.message.trim().length > 0
          ? body.message
          : fallback;
      throw { status: response.status, message };
    }
    notifyRoomsChanged();
  },
};
