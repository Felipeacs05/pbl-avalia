import { GraduationCap } from "lucide-react";
import { LoginAuth } from "@/components/features/auth/LoginAuth";

// src/app/page.tsx (AQUI É O LOGIN)

export default function LoginPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-bg bg-[radial-gradient(ellipse_at_top,rgba(143,78,56,0.16),transparent_58%)] text-on-surface px-5 py-10 lg:bg-none lg:grid lg:grid-cols-[44%_1fr] lg:items-stretch lg:justify-stretch lg:p-0">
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

      <div className="flex flex-col items-center text-center mb-7 lg:hidden">
        <div className="w-16 h-16 rounded-[20px] bg-primary text-on-primary flex items-center justify-center shadow-lg shadow-primary/25 ring-1 ring-white/10">
          <GraduationCap size={34} strokeWidth={1.9} aria-hidden="true" />
        </div>
        <span className="text-[34px] font-bold leading-none tracking-[-0.03em] text-on-surface mt-3.5">
          Avalia
        </span>
        <p className="text-xs font-medium text-on-surface-variant mt-1.5 tracking-wide">
          Avaliação contínua em salas PBL
        </p>
      </div>

      <div className="bg-surface/95 border border-outline p-6 sm:p-8 rounded-3xl shadow-2xl shadow-black/30 flex flex-col items-start w-full max-w-md lg:bg-transparent lg:border-0 lg:shadow-none lg:rounded-none lg:max-w-[520px] lg:p-10 lg:m-auto">
        <div className="hidden lg:flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 rounded-[9px] bg-primary text-on-primary flex items-center justify-center shrink-0">
            <GraduationCap size={18} aria-hidden="true" />
          </div>
          <span className="text-xl font-bold text-on-surface tracking-tight">Avalia</span>
        </div>

        <h1 className="text-xl font-bold text-on-surface mb-1 tracking-tight text-left w-full lg:text-[32px] lg:leading-[1.15] lg:mb-5">
          Acessar Conta
        </h1>
        <p className="text-xs text-on-surface-variant mb-5 text-left w-full lg:hidden">
          Entre com seu e-mail e senha para continuar.
        </p>

        <LoginAuth />
      </div>
    </main>
  );
}
