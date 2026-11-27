import React from "react";
import { GraduationCap } from "lucide-react";
import { RegisterAuth } from "@/components/features/auth/RegisterAuth";

// src/app/register/page.tsx

export default function RegisterPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-surface-high p-4 lg:grid lg:grid-cols-[44%_1fr] lg:items-stretch lg:justify-stretch lg:bg-bg lg:p-0">
      <aside
        aria-hidden="true"
        className="hidden lg:flex items-center justify-center gap-5 bg-surface border-r border-outline p-12"
      >
        <div className="w-[88px] h-[88px] rounded-[25px] bg-primary text-on-primary flex items-center justify-center shrink-0">
          <GraduationCap size={44} strokeWidth={1.8} />
        </div>
        <span className="text-[64px] font-bold leading-none tracking-[-0.02em] text-on-surface">
          Avalia
        </span>
      </aside>

      <div className="bg-surface p-8 rounded-2xl shadow-lg flex flex-col items-center w-full max-w-md lg:bg-transparent lg:shadow-none lg:rounded-none lg:max-w-[520px] lg:p-10 lg:m-auto lg:items-start">
        <div className="hidden lg:flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 rounded-[9px] bg-primary text-on-primary flex items-center justify-center shrink-0">
            <GraduationCap size={18} aria-hidden="true" />
          </div>
          <span className="text-xl font-bold text-on-surface tracking-tight">Avalia</span>
        </div>

        <h1 className="text-2xl font-bold text-on-surface mb-6 lg:text-[32px] lg:leading-[1.15] lg:text-left lg:w-full lg:mb-5">
          Criar Nova Conta
        </h1>

        {/* O componente isolado que contém a UI, os estados e a comunicação com a API */}
        <RegisterAuth />
      </div>
    </main>
  );
}
