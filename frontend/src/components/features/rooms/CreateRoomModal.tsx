import React, { useState } from "react";
import { X } from "lucide-react";

interface CreateRoomModalProps {
  onClose: () => void;
  onSubmit: (name: string) => Promise<void>; 
}

export function CreateRoomModal({ onClose, onSubmit }: CreateRoomModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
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
      setError("Erro ao criar a sala. Tente novamente.");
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

        <h2 className="text-xl font-bold mb-1 text-on-surface pr-10">Criar Matéria</h2>
        <p className="text-xs text-on-surface-variant mb-4">
          O problema nasce com o preset de critérios, que você ajusta na Tabela de Desempenho.
        </p>

        {error && (
          <div role="alert" className="mb-4 bg-danger-container border border-danger/40 text-on-danger-container p-3 rounded-xl text-sm font-semibold">
            {error}
          </div>
        )}

        <div className="space-y-4 mb-6">
          <div>
            <div className="flex justify-between mb-1">
              <label htmlFor="room-name" className="block text-sm font-semibold text-on-surface">
                Título
                <span className="sr-only">Nome da sala</span>
              </label>
              <span className={`text-xs font-medium ${name.length > 100 ? 'text-danger' : 'text-on-surface-variant'}`}>
                {name.length}/100
              </span>
            </div>
            
            <input 
              id="room-name"
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSubmitting}
              placeholder="Matéria 1" 
              className={`w-full min-h-11 bg-surface-high border border-outline-strong text-on-surface placeholder:text-on-surface-variant rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 transition-all ${
                name.length > 100 ? 'ring-2 ring-danger' : 'focus:ring-accent'
              }`}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1 text-on-surface">Descrição</label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              placeholder="Descreva a matéria" 
              rows={3}
              className="w-full bg-surface-high border border-outline-strong text-on-surface placeholder:text-on-surface-variant rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-accent resize-none"
            />
          </div>
        </div>

        <button 
          onClick={handleSubmit} 
          disabled={isSubmitting}
          className="w-full min-h-11 bg-primary hover:bg-primary-hover text-on-primary py-3 rounded-xl font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Criando..." : "Criar"}
        </button>
      </div>
    </div>
  );
}
