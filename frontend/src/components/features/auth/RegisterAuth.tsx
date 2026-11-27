'use client';

// src/components/features/auth/RegisterAuth.tsx

import React from "react";
import Link from "next/link";
import { Toast } from "@/components/ui/Toast";
import { useRegistration } from "@/hooks/useRegistration";

export function RegisterAuth() {
    const {
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    image,
    toast,
    setToast,
    loading,
    handleImageChange,
    handleSubmit,
    } = useRegistration();

    return (
    <>
        {toast && (
        <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
        />
        )}

        <form onSubmit={handleSubmit} className="space-y-4 w-full max-w-sm">
        <div>
            <label htmlFor="name" className="block text-sm font-medium text-on-surface mb-1">Nome Completo</label>
            <input
            id="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            placeholder="Ex: João da Silva"
            disabled={loading}
            className="w-full p-3 border border-outline-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-60 placeholder:text-on-surface-variant text-on-surface"
            />
        </div>

        <div>
            <label htmlFor="email" className="block text-sm font-medium text-on-surface mb-1">E-mail</label>
            <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            placeholder="seu@email.com"
            disabled={loading}
            className="w-full p-3 border border-outline-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-60 placeholder:text-on-surface-variant text-on-surface"
            />
        </div>

        <div className="grid grid-cols-2 gap-3">
            <div>
            <label htmlFor="password" className="block text-sm font-medium text-on-surface mb-1">Senha</label>
            <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                placeholder="••••••••"
                disabled={loading}
                className="w-full p-3 border border-outline-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-60 placeholder:text-on-surface-variant text-on-surface"
            />
            </div>
            <div>
            <label htmlFor="confirm-password" className="block text-sm font-medium text-on-surface mb-1">Confirme sua senha</label>
            <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                placeholder="••••••••"
                disabled={loading}
                className="w-full p-3 border border-outline-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-60 placeholder:text-on-surface-variant text-on-surface"
            />
            </div>
        </div>

        <div>
            {/* [OPCIONAL] Indicação sutil de que o campo não é obrigatório (Estética e design minimalista) */}
            <label htmlFor="image" className="block text-sm font-medium text-on-surface mb-1">
                Foto de Perfil <span className="text-xs font-normal text-on-surface-variant">(Opcional)</span>
            </label>
            {/* [OPCIONAL] Atributo nativo `required` removido: o navegador não bloqueia mais o envio com "Selecione um arquivo." */}
            <input
            id="image"
            type="file"
            accept="image/png, image/jpeg, image/jpg"
            onChange={handleImageChange}
            disabled={loading}
            className="w-full text-sm text-on-surface-variant file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-primary-container file:text-accent hover:file:bg-primary transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            />
            {image && (
            <p className="text-[11px] text-success mt-2 font-semibold ml-1">
                ✓ Imagem selecionada com sucesso
            </p>
            )}
        </div>

        <button
            type="submit"
            disabled={loading}
            className="w-full min-h-11 min-w-11 bg-primary hover:bg-primary-hover text-on-primary py-3 rounded-xl font-semibold text-sm shadow-sm transition-colors flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed mt-4"
        >
            {loading ? "Criando conta..." : "Cadastrar"}
        </button>

        <div className="text-center pt-2">
            <p className="text-sm text-on-surface-variant">
            Já tem uma conta?{" "}
            <Link href="/" className="font-semibold text-accent hover:text-accent hover:underline transition-colors">
                Faça login
            </Link>
            </p>
        </div>
        </form>
    </>
    );
}
