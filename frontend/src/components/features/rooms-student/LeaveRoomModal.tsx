"use client";

import React, { useEffect, useId, useRef } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";

interface LeaveRoomModalProps {
  roomName: string;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
  isLeaving?: boolean;
  error?: string | null;
}

/**
 * Diálogo de confirmação para saída voluntária da sala tutorial.
 * Informa manutenção de dados, perda de acesso e notificação ao tutor antes de qualquer chamada à API.
 */
export function LeaveRoomModal({
  roomName,
  onConfirm,
  onClose,
  isLeaving = false,
  error = null,
}: LeaveRoomModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }

    return () => {
      if (dialog.open && typeof dialog.close === "function") {
        dialog.close();
      }
    };
  }, []);

  const handleCancel = (e: React.SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
    if (!isLeaving) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={handleCancel}
      className="m-auto w-full max-w-md rounded-3xl border border-outline bg-surface p-0 text-on-surface shadow-2xl"
    >
      <div className="relative flex flex-col gap-4 p-6">
        <button
          type="button"
          onClick={onClose}
          disabled={isLeaving}
          aria-label="Fechar"
          className="absolute top-3 right-3 min-w-11 min-h-11 flex items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-high hover:text-on-surface disabled:opacity-50 cursor-pointer"
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 pr-10">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-danger-container text-on-danger-container">
            <AlertTriangle size={20} aria-hidden="true" />
          </div>
          <h2 id={titleId} className="text-lg font-bold leading-tight text-on-surface">
            Sair de {roomName}?
          </h2>
        </div>

        <div id={descriptionId} className="space-y-2 text-sm leading-relaxed text-on-surface-variant">
          <p>
            Ao confirmar a saída da sala <strong className="font-semibold text-on-surface">{roomName}</strong>:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Seus dados, notas e histórico serão mantidos no sistema.</li>
            <li>Você perderá o acesso imediato à sala, aos problemas e às sessões dela.</li>
            <li>O tutor responsável pela sala será notificado sobre a sua saída.</li>
          </ul>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-danger/40 bg-danger-container px-3 py-2 text-xs font-semibold text-on-danger-container"
          >
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isLeaving}
            autoFocus
            className="min-h-11 cursor-pointer rounded-2xl border border-outline-strong bg-surface-high py-3 text-sm font-bold text-on-surface transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void onConfirm()}
            disabled={isLeaving}
            className="min-h-11 flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-danger-container border border-danger/50 py-3 text-sm font-bold text-on-danger-container transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLeaving && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            <span>Sair da sala</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
