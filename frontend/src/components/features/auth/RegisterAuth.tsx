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

        <form onSubmit={handleSubmit} className="space-y-4 w-full max-w-sm lg:max-w-none lg:space-y-[18px]">
        <div>
            <label htmlFor="name" className="block text-sm font-medium lg:font-semibold text-on-surface mb-1 lg:mb-1.5">Nome Completo</label>
            <input
            id="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            placeholder="Ex: João da Silva"
            disabled={loading}
            className="w-full p-3 lg:h-12 lg:min-h-12 lg:px-3.5 lg:py-0 border border-outline-strong lg:bg-bg rounded-xl focus:outline-none focus:ring-2 focus:ring-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 placeholder:text-on-surface-variant text-on-surface lg:text-[15px]"
            />
        </div>

        <div>
            <label htmlFor="email" className="block text-sm font-medium lg:font-semibold text-on-surface mb-1 lg:mb-1.5">E-mail</label>
            <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            placeholder="seu@email.com"
            disabled={loading}
            className="w-full p-3 lg:h-12 lg:min-h-12 lg:px-3.5 lg:py-0 border border-outline-strong lg:bg-bg rounded-xl focus:outline-none focus:ring-2 focus:ring-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 placeholder:text-on-surface-variant text-on-surface lg:text-[15px]"
            />
        </div>

        <div className="grid grid-cols-2 gap-3 lg:gap-4">
            <div>
            <label htmlFor="password" className="block text-sm font-medium lg:font-semibold text-on-surface mb-1 lg:mb-1.5">Senha</label>
            <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                placeholder="••••••••"
                disabled={loading}
                className="w-full p-3 lg:h-12 lg:min-h-12 lg:px-3.5 lg:py-0 border border-outline-strong lg:bg-bg rounded-xl focus:outline-none focus:ring-2 focus:ring-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 placeholder:text-on-surface-variant text-on-surface lg:text-[15px]"
            />
            </div>
            <div>
            <label htmlFor="confirm-password" className="block text-sm font-medium lg:font-semibold text-on-surface mb-1 lg:mb-1.5">Confirme sua senha</label>
            <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                placeholder="••••••••"
                disabled={loading}
                className="w-full p-3 lg:h-12 lg:min-h-12 lg:px-3.5 lg:py-0 border border-outline-strong lg:bg-bg rounded-xl focus:outline-none focus:ring-2 focus:ring-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 placeholder:text-on-surface-variant text-on-surface lg:text-[15px]"
            />
            </div>
        </div>

        <div>
            {/* [OPCIONAL] Indicação sutil de que o campo não é obrigatório (Estética e design minimalista) */}
            <label htmlFor="image" className="block text-sm font-medium lg:font-semibold text-on-surface mb-1 lg:mb-1.5">
                Foto de Perfil <span className="text-xs font-normal text-on-surface-variant">(Opcional)</span>
            </label>
            {/* [OPCIONAL] Atributo nativo `required` removido: o navegador não bloqueia mais o envio com "Selecione um arquivo." */}
            <input
            id="image"
            type="file"
            accept="image/png, image/jpeg, image/jpg"
            onChange={handleImageChange}
            disabled={loading}
            className="w-full text-sm text-on-surface-variant file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-primary-container file:text-accent hover:file:bg-primary lg:file:rounded-full lg:file:px-5 lg:file:h-12 lg:file:py-0 lg:file:text-on-primary-container lg:hover:file:bg-primary-container lg:hover:file:brightness-110 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 disabled:cursor-not-allowed"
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
            className="w-full min-h-11 min-w-11 lg:h-12 lg:min-h-12 bg-primary hover:bg-primary-hover text-on-primary py-3 lg:py-0 lg:px-6 rounded-xl lg:rounded-full font-semibold text-sm lg:text-[15px] shadow-sm transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-70 disabled:cursor-not-allowed mt-4"
        >
            {loading ? "Criando conta..." : "Cadastrar"}
        </button>

        <div className="text-center pt-2">
            <p className="text-sm text-on-surface-variant">
            Já tem uma conta?{" "}
            <Link href="/login" className="font-semibold lg:font-bold text-accent hover:text-accent hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded">
                Faça login
            </Link>
            </p>
        </div>
        </form>
    </>
    );
}
