import React, { useEffect } from "react";
import { AlertCircle, CheckCircle, X } from "lucide-react";

interface ToastProps {
  message: string;
  type?: "success" | "error";
  onClose: () => void;
  inline?: boolean; // true: fica no fluxo da página, acima do título, em vez de flutuar por cima
}

export function Toast({ message, type = "error", onClose, inline = false }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isError = type === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className={inline ? "w-full flex justify-center mb-4" : "fixed top-6 left-1/2 -translate-x-1/2 z-50 animate-[bounce_0.3s_ease-in-out]"}
    >
      <div className="bg-surface-high px-5 py-3 rounded-2xl shadow-xl border border-outline flex items-center gap-3 min-w-[300px]">
        {isError ? (
          <AlertCircle className="text-danger shrink-0" size={20} />
        ) : (
          <CheckCircle className="text-success shrink-0" size={20} />
        )}
        
        <p className="text-sm font-semibold text-on-surface flex-1">{message}</p>
        
        <button
          onClick={onClose}
          aria-label="Fechar notificação"
          className="min-w-11 min-h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-primary-container transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
