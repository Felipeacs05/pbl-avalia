import React from "react";
import { RegisterAuth } from "@/components/features/auth/RegisterAuth";
import { AvaliaMark } from "@/components/ui/AvaliaLogo";

// src/app/register/page.tsx

export default function RegisterPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-surface-high p-4 lg:grid lg:grid-cols-[44%_1fr] lg:items-stretch lg:justify-stretch lg:bg-bg lg:p-0">
      <aside
        aria-hidden="true"
        className="hidden lg:flex items-center justify-center gap-5 bg-surface border-r border-outline p-12"
      >
        <AvaliaMark size={88} />
        <span className="text-[64px] font-bold leading-none tracking-[-0.02em] text-on-surface">
          Avalia
        </span>
      </aside>

      <div className="bg-surface p-8 rounded-2xl shadow-lg flex flex-col items-center w-full max-w-md lg:bg-transparent lg:shadow-none lg:rounded-none lg:max-w-[520px] lg:p-10 lg:m-auto lg:items-start">
        <div className="hidden lg:flex items-center gap-2.5 mb-5">
          <AvaliaMark size={32} />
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
