import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  FileBarChart2,
  GraduationCap,
  SlidersHorizontal,
  UserCheck,
  Users,
} from "lucide-react";
import { AvaliaMark } from "@/components/ui/AvaliaLogo";

const FEATURES = [
  {
    icon: BookOpen,
    title: "Salas de Tutores e Alunos",
    description:
      "Crie salas por disciplina, compartilhe o código ou link de convite e alterne entre as visões de tutor e de aluno na mesma conta.",
  },
  {
    icon: Users,
    title: "Grupos e Papéis da Sessão",
    description:
      "Organize estudantes em grupos tutoriais e defina os papéis de cada encontro PBL para manter o andamento claro e colaborativo.",
  },
  {
    icon: ClipboardCheck,
    title: "Presença e Acompanhamento",
    description:
      "Faça a chamada em poucos toques e registre observações de participação e comportamento da turma sem interromper a dinâmica da sessão.",
  },
  {
    icon: SlidersHorizontal,
    title: "Critérios e Pesos Personalizados",
    description:
      "Configure critérios de avaliação e ajuste pesos por problema de acordo com a sua disciplina, garantindo transparência em cada nota.",
  },
  {
    icon: UserCheck,
    title: "Autoavaliação e Avaliação por Pares",
    description:
      "Libere ciclos de autoavaliação e avaliação entre colegas de grupo diretamente no sistema, fortalecendo a reflexão individual e coletiva.",
  },
  {
    icon: FileBarChart2,
    title: "Feedbacks e Relatórios Finais",
    description:
      "Envie devolutivas privadas por problema para cada estudante e gere relatórios consolidados da turma prontos para consulta e exportação.",
  },
];

const STUDENT_HIGHLIGHTS = [
  "Ingresse nas salas facilmente usando código ou link de convite",
  "Acompanhe problemas, sessões e o seu grupo em um só lugar",
  "Responda autoavaliações e avaliações entre pares quando liberadas",
  "Consulte feedbacks privados do tutor organizados por problema",
];

const TUTOR_HIGHLIGHTS = [
  "Crie salas, organize grupos e estruture problemas e sessões PBL",
  "Registre presença, papéis da sessão e observações da turma",
  "Personalize critérios, pesos e realize ajustes de nota com agilidade",
  "Envie feedbacks individuais e exporte relatórios finais da turma",
];

const STEPS = [
  {
    number: "01",
    title: "Crie sua conta",
    description:
      "Faça seu cadastro em segundos com nome, e-mail e senha para acessar a plataforma.",
  },
  {
    number: "02",
    title: "Entre ou crie uma sala",
    description:
      "Tutores criam salas e compartilham o código; alunos entram imediatamente pelo código ou link.",
  },
  {
    number: "03",
    title: "Acompanhe sessões e avaliações",
    description:
      "Conduza chamadas, papéis, autoavaliações, avaliações por pares, feedbacks e relatórios finais.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-bg text-on-surface">
      <main className="flex-1">
        {/* 1. Hero Section */}
        <section className="relative min-h-[88vh] flex flex-col items-center justify-center overflow-hidden px-5 py-20 sm:px-8 bg-[radial-gradient(ellipse_at_top,rgba(47,91,211,0.22),transparent_62%)]">
          {/* Logo do Avalia como marca d'água sutil ao fundo */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <Image
              src="/logo_avalia.png"
              alt=""
              width={680}
              height={680}
              priority
              className="w-[340px] sm:w-[540px] lg:w-[680px] h-auto object-contain opacity-12 brightness-0 invert [[data-theme=light]_&]:filter-none [[data-theme=light]_&]:opacity-[0.07]"
            />
          </div>

          <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-outline bg-surface/80 backdrop-blur-xs px-4 py-1.5 text-xs font-semibold tracking-wide text-accent mb-6">
              <AvaliaMark size={14} />
              Plataforma virtual para metodologia PBL
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-on-surface leading-[1.1] max-w-3xl">
              Avalia
            </h1>

            <p className="mt-4 text-xl sm:text-2xl font-semibold text-on-surface/90 max-w-2xl">
              Conheça mais sobre o nosso projeto
            </p>

            <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-on-surface-variant">
              A plataforma virtual que organiza, agiliza e dá suporte completo às sessões tutoriais
              da metodologia PBL — conectando alunos e tutores sem perder a essência da aprendizagem
              baseada em problemas.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 w-full sm:w-auto">
              <Link
                href="/login"
                className="w-full sm:w-auto sm:min-w-[180px] min-h-12 px-8 py-3 rounded-2xl sm:rounded-full bg-primary hover:bg-primary-hover text-on-primary font-semibold text-sm sm:text-[15px] shadow-sm transition-all flex items-center justify-center active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="w-full sm:w-auto sm:min-w-[180px] min-h-12 px-8 py-3 rounded-2xl sm:rounded-full border border-outline-strong bg-surface/50 hover:bg-surface-high text-on-surface font-semibold text-sm sm:text-[15px] transition-all flex items-center justify-center active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Cadastrar
              </Link>
            </div>
          </div>

          <a
            href="#sobre"
            aria-label="Rolar para saber mais sobre o Avalia"
            className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 inline-flex flex-col items-center gap-1 text-xs font-medium text-on-surface-variant hover:text-on-surface transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded-lg px-2 py-1"
          >
            <span>Explorar</span>
            <ChevronDown size={18} aria-hidden="true" className="animate-bounce" />
          </a>
        </section>

        {/* 2. Seção "O que é o Avalia" */}
        <section id="sobre" className="py-16 sm:py-24 px-5 sm:px-8 border-t border-outline/60">
          <div className="max-w-4xl mx-auto text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-accent">
              O que é o Avalia
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-on-surface">
              A experiência completa do PBL, com suporte virtual do início ao fim
            </h2>
            <p className="mt-6 max-w-3xl mx-auto text-base sm:text-lg leading-relaxed text-on-surface-variant">
              O Avalia digitaliza e agiliza o andamento das sessões da metodologia{" "}
              <strong className="font-semibold text-on-surface">
                PBL (Problem-Based Learning)
              </strong>{" "}
              sem abrir mão dos seus pilares: trabalho em grupo, autonomia estudantil e avaliação
              contínua. Em um ambiente único, tutores acompanham o progresso problema a problema e
              alunos participam ativamente de cada etapa — da discussão em grupo às devolutivas
              individuais.
            </p>
          </div>
        </section>

        {/* 3. Seção de Funcionalidades */}
        <section className="py-16 sm:py-24 px-5 sm:px-8 bg-surface/40 border-y border-outline/60">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
              <span className="text-xs font-semibold uppercase tracking-widest text-accent">
                Funcionalidades
              </span>
              <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-on-surface">
                Recursos pensados para o fluxo real das sessões tutoriais
              </h2>
              <p className="mt-4 text-sm sm:text-base text-on-surface-variant leading-relaxed">
                Cada ferramenta foi desenhada para reduzir o tempo operacional e manter o foco no
                aprendizado da turma.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <article
                  key={title}
                  className="bg-surface border border-outline rounded-2xl p-6 transition-all duration-200 hover:border-outline-strong hover:bg-surface-high/60 flex flex-col"
                >
                  <div className="w-11 h-11 rounded-xl bg-primary-container text-accent flex items-center justify-center mb-5 shrink-0">
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-on-surface mb-2">{title}</h3>
                  <p className="text-sm leading-relaxed text-on-surface-variant">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Seção "Para Alunos e Tutores" + "Como funciona" */}
        <section className="py-16 sm:py-24 px-5 sm:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
              <span className="text-xs font-semibold uppercase tracking-widest text-accent">
                Para Alunos e Tutores
              </span>
              <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-on-surface">
                Uma conta, dois papéis integrados
              </h2>
              <p className="mt-4 text-sm sm:text-base text-on-surface-variant leading-relaxed">
                Seja conduzindo uma turma ou participando como estudante, o Avalia adapta a visão ao
                que você precisa em cada sala.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14 sm:mb-16">
              <div className="bg-surface border border-outline rounded-2xl p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-primary-container text-accent flex items-center justify-center shrink-0">
                    <GraduationCap size={20} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-on-surface">Para Alunos</h3>
                </div>
                <ul className="space-y-3.5">
                  {STUDENT_HIGHLIGHTS.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm sm:text-[15px] text-on-surface-variant"
                    >
                      <CheckCircle2
                        size={18}
                        aria-hidden="true"
                        className="text-accent shrink-0 mt-0.5"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-surface border border-outline rounded-2xl p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-primary-container text-accent flex items-center justify-center shrink-0">
                    <ClipboardCheck size={20} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-on-surface">Para Tutores</h3>
                </div>
                <ul className="space-y-3.5">
                  {TUTOR_HIGHLIGHTS.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm sm:text-[15px] text-on-surface-variant"
                    >
                      <CheckCircle2
                        size={18}
                        aria-hidden="true"
                        className="text-accent shrink-0 mt-0.5"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Fluxo rápido em 3 passos */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {STEPS.map((step) => (
                <div
                  key={step.number}
                  className="bg-surface/60 border border-outline rounded-2xl p-6 flex flex-col"
                >
                  <span className="text-xs font-mono font-bold tracking-widest text-accent mb-3">
                    PASSO {step.number}
                  </span>
                  <h3 className="text-base sm:text-lg font-semibold text-on-surface mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-on-surface-variant">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. CTA Final */}
        <section className="py-16 sm:py-24 px-5 sm:px-8">
          <div className="max-w-4xl mx-auto bg-surface border border-outline rounded-3xl px-6 py-12 sm:px-12 sm:py-16 text-center shadow-xl shadow-black/20">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-on-surface">
              Comece agora a usar o Avalia
            </h2>
            <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base text-on-surface-variant leading-relaxed">
              Acesse sua conta ou crie um cadastro gratuito para acompanhar salas, grupos, sessões e
              avaliações PBL de forma simples e organizada.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 w-full sm:w-auto">
              <Link
                href="/login"
                className="w-full sm:w-auto sm:min-w-[180px] min-h-12 px-8 py-3 rounded-2xl sm:rounded-full bg-primary hover:bg-primary-hover text-on-primary font-semibold text-sm sm:text-[15px] shadow-sm transition-all flex items-center justify-center active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="w-full sm:w-auto sm:min-w-[180px] min-h-12 px-8 py-3 rounded-2xl sm:rounded-full border border-outline-strong bg-transparent hover:bg-surface-high text-on-surface font-semibold text-sm sm:text-[15px] transition-all flex items-center justify-center active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Cadastrar
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer simples */}
      <footer className="border-t border-outline py-8 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-on-surface-variant">
          <div className="flex items-center gap-2.5 text-on-surface font-semibold">
            <span className="w-7 h-7 rounded-lg bg-brand text-on-brand flex items-center justify-center shrink-0">
              <AvaliaMark size={16} />
            </span>
            <span>Avalia</span>
          </div>
          <p className="text-xs text-center sm:text-right text-on-surface-variant">
            Plataforma de acompanhamento e avaliação para metodologia PBL.
          </p>
        </div>
      </footer>
    </div>
  );
}
