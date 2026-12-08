import { LoginAuth } from "@/components/features/auth/LoginAuth";
import { AvaliaMark } from "@/components/ui/AvaliaLogo";
import { Check } from "lucide-react";

const BENEFITS = [
  "Chamada e papéis da sessão em poucos toques",
  "Critérios e pesos definidos pelo tutor",
  "Autoavaliação, avaliação por pares e feedback privado",
];

// src/app/page.tsx (AQUI É O LOGIN)

export default function LoginPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-bg bg-[radial-gradient(ellipse_at_top,rgba(47,91,211,0.16),transparent_58%)] text-on-surface px-5 py-10 lg:bg-none lg:grid lg:grid-cols-[44%_1fr] lg:items-stretch lg:justify-stretch lg:p-0">
      <aside className="hidden lg:flex flex-col justify-center gap-8 bg-surface border-r border-outline p-12 xl:p-16">
        <div className="flex items-center gap-5" aria-hidden="true">
          <div className="w-[88px] h-[88px] rounded-[25px] bg-brand text-on-brand flex items-center justify-center shrink-0">
            <AvaliaMark size={54} />
          </div>
          <span className="text-[64px] font-bold leading-none tracking-[-0.02em] text-on-surface">
            Avalia
          </span>
        </div>
        <div className="max-w-md space-y-4">
          <p className="text-2xl font-bold leading-snug text-on-surface">
            Acompanhamento tutorial de PBL, problema a problema.
          </p>
          <p className="text-base leading-relaxed text-on-surface-variant">
            O Avalia é um sistema de acompanhamento de sessões tutoriais. O tutor registra a sessão, avalia com seus
            próprios critérios e devolve feedback organizado para cada aluno do grupo.
          </p>
        </div>
        <ul className="max-w-md space-y-3">
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-start gap-3 text-[15px] text-on-surface">
              <span className="mt-0.5 w-6 h-6 rounded-full bg-primary-container text-accent flex items-center justify-center shrink-0">
                <Check size={14} strokeWidth={3} aria-hidden="true" />
              </span>
              {benefit}
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex flex-col items-center text-center mb-7 lg:hidden">
        <div className="w-16 h-16 rounded-[20px] bg-brand text-on-brand flex items-center justify-center shadow-lg shadow-brand/25 ring-1 ring-white/10">
          <AvaliaMark size={40} />
        </div>
        <span className="text-[34px] font-bold leading-none tracking-[-0.03em] text-on-surface mt-3.5">
          Avalia
        </span>
        <p className="text-sm text-on-surface-variant mt-2 max-w-xs leading-relaxed">
          O Avalia é um sistema de acompanhamento de sessões tutoriais do PBL, problema a problema.
        </p>
      </div>

      <div className="bg-surface/95 border border-outline p-6 sm:p-8 rounded-3xl shadow-2xl shadow-black/30 flex flex-col items-start w-full max-w-md lg:bg-transparent lg:border-0 lg:shadow-none lg:rounded-none lg:max-w-[520px] lg:p-10 lg:m-auto">
        <h1 className="text-xl font-bold text-on-surface mb-1 tracking-tight text-left w-full lg:text-[32px] lg:leading-[1.15] lg:mb-2">
          Acessar Conta
        </h1>
        <p className="text-sm text-on-surface-variant mb-5 text-left w-full lg:text-[15px] lg:mb-7">
          Use o e-mail cadastrado como tutor ou aluno.
        </p>

        <LoginAuth />
      </div>
    </main>
  );
}
