"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { PrimaryButton } from "../../ui/PrimaryButton";

interface EnterRoomModalProps {
  name: string;
  email: string;
  initialCode?: string; // vem preenchido quando o aluno chega por link
  onClose: () => void;
  onEnter: (code: string) => void;
}

export function EnterRoomModal({ name, email, initialCode = "", onClose, onEnter }: EnterRoomModalProps) {
  // Começa com o código do link (se houver), mas o aluno ainda pode editar
  const [code, setCode] = useState(initialCode);

  const handleConfirm = () => {
    if (!code.trim()) return; // não deixa entrar com o campo vazio
    onEnter(code.trim().toUpperCase());
  };

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-surface border border-outline w-full max-w-sm rounded-3xl p-6 text-on-surface shadow-2xl relative">
        <button
          onClick={onClose}
          type="button"
          aria-label="Fechar"
          className="absolute top-3 right-3 min-w-11 min-h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-high transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>

        <p className="text-xs text-on-surface-variant mb-3">Você está entrando como</p>

        <div className="flex items-center gap-3 mb-4 pr-8">
          <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container font-bold flex items-center justify-center shrink-0">
            {name[0]}
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-bold leading-tight text-on-surface truncate">{name}</h2>
            <span className="inline-block bg-surface-high text-on-surface-variant text-xs px-2 py-0.5 rounded-xl mt-1 truncate max-w-full">{email}</span>
          </div>
        </div>

        <hr className="border-t border-outline mb-4" />

        <p className="text-sm text-center text-on-surface-variant mb-4">
          Digite o código da sala para participar como aluno.
        </p>

        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Código da sala"
          className="w-full min-h-11 bg-surface-high border border-outline-strong text-on-surface placeholder:text-on-surface-variant text-center rounded-xl px-4 py-3 text-base font-mono tracking-[0.08em] placeholder:font-sans placeholder:tracking-normal outline-none focus:ring-2 focus:ring-accent"
          aria-describedby="enter-room-code-hint"
        />
        <p id="enter-room-code-hint" className="text-xs text-center text-on-surface-variant mt-2 mb-3">
          São 6 letras e números, informados pelo tutor.
        </p>

        <PrimaryButton onClick={handleConfirm}>Entrar em Sala PBL</PrimaryButton>
      </div>
    </div>
  );
}