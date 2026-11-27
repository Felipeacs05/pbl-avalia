import React, { useState } from "react";
import { X } from "lucide-react";

import { Room } from "../../../types/room";

interface EditRoomModalProps {
  room?: Room;
  initialName?: string;
  onClose: () => void;
  onSubmit: (name: string) => Promise<void>;
}

export function EditRoomModal({
  room,
  initialName,
  onClose,
  onSubmit,
}: EditRoomModalProps) {
  const [name, setName] = useState(room?.name ?? initialName ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    const trimmedName = name.trim();

    if (trimmedName.length < 3 || trimmedName.length > 100) {
      setError("O nome da sala deve ter entre 3 e 100 caracteres.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await onSubmit(trimmedName);
      onClose();
    } catch {
      setError("Erro ao atualizar a sala. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-surface border border-outline w-full max-w-sm rounded-3xl p-6 text-on-surface shadow-2xl relative">
        <button
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Fechar"
          className="absolute top-3 right-3 min-w-11 min-h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-high transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>

        <h2 className="text-xl font-bold mb-1 text-on-surface pr-10">Editar Sala</h2>
        <p className="text-xs text-on-surface-variant mb-4">Altere o nome da sala</p>

        {error && (
          <div
            role="alert"
            className="mb-4 bg-danger-container border border-danger/40 text-on-danger-container p-3 rounded-xl text-sm font-semibold"
          >
            {error}
          </div>
        )}

        <div className="space-y-4 mb-6">
          <div>
            <div className="flex justify-between mb-1">
              <label
                htmlFor="room-name-edit"
                className="block text-sm font-semibold text-on-surface"
              >
                Título
                <span className="sr-only">Nome da sala</span>
              </label>
              <span
                className={`text-xs font-medium ${
                  name.length > 100 ? "text-danger" : "text-on-surface-variant"
                }`}
              >
                {name.length}/100
              </span>
            </div>

            <input
              id="room-name-edit"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSubmitting}
              placeholder="Nome da sala"
              className={`w-full min-h-11 bg-surface-high border border-outline-strong text-on-surface placeholder:text-on-surface-variant rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 transition-all ${
                name.length > 100 ? "ring-2 ring-red-400" : "focus:ring-accent"
              }`}
            />
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full min-h-11 bg-primary hover:bg-primary-hover text-on-primary py-3 rounded-xl font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </div>
  );
}
