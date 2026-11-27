// src/components/ui/ConfirmModal.tsx

// Modal genérico de confirmação ("Tem certeza?"). Usado pelos botões do card de problema
// (extrair, editar e excluir), e pode ser reaproveitado em qualquer outra ação do app.
"use client";

import React, { useEffect, useState } from "react";
import { X, AlertTriangle, Loader2 } from "lucide-react";

interface ConfirmModalProps {
  title: string;
  message: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: "default" | "danger"; // "danger" deixa o botão vermelho (ex.: excluir)
  role?: "alertdialog" | "dialog";
  isLoading?: boolean;
  modalId?: string;
  messageId?: string;
  confirmButtonId?: string;
  cancelButtonId?: string;
  onConfirm: () => void | Promise<void>; // pode ser async: o modal mostra o carregamento
  onClose: () => void;
}

export function ConfirmModal({
  title,
  message,
  confirmLabel,
  cancelLabel = "Cancelar",
  variant = "default",
  role = "alertdialog",
  isLoading = false,
  modalId,
  messageId = "confirm-modal-message",
  confirmButtonId,
  cancelButtonId,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isDanger = variant === "danger";
  const busy = isConfirming || isLoading;

  // Esc fecha, exceto enquanto a ação está em andamento
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, busy]);

  const handleConfirm = async () => {
    setError(null);
    setIsConfirming(true);
    try {
      await onConfirm(); // quem fecha o modal (ou navega) é a página
    } catch {
      setError("Não foi possível concluir a ação. Tente novamente.");
      setIsConfirming(false);
    }
  };

  return (
    <div
      id={modalId}
      role={role}
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby={messageId}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => !busy && onClose()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-outline w-full max-w-sm rounded-3xl p-6 shadow-2xl relative text-on-surface flex flex-col gap-4"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Fechar"
          className="absolute top-3 right-3 min-w-11 min-h-11 flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors rounded-full hover:bg-surface-high disabled:opacity-50 cursor-pointer"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 pr-10">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              isDanger ? "bg-danger-container text-on-danger-container" : "bg-primary-container text-on-primary-container"
            }`}
          >
            <AlertTriangle size={20} />
          </div>
          <h2 id="confirm-modal-title" className="text-lg font-bold text-on-surface leading-tight">
            {title}
          </h2>
        </div>

        <div id={messageId} className="text-sm text-on-surface-variant leading-relaxed">
          {message}
        </div>

        {error && (
          <p role="alert" className="text-xs font-semibold text-on-danger-container bg-danger-container border border-danger/30 rounded-xl px-3 py-2">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            id={cancelButtonId}
            type="button"
            onClick={onClose}
            disabled={busy}
            autoFocus={isDanger} // em ações perigosas, o foco começa em "Cancelar" (Enter não exclui por acidente)
            className="min-h-11 py-3 rounded-2xl border border-outline-strong bg-surface-high text-on-surface font-bold text-sm hover:bg-primary-container transition-colors disabled:opacity-60 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            id={confirmButtonId}
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            autoFocus={!isDanger}
            className={`min-h-11 py-3 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer ${
              isDanger ? "bg-red-700 hover:bg-red-600 text-on-primary" : "bg-primary text-on-primary hover:brightness-110"
            }`}
          >
            {busy && <Loader2 size={16} className="animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
