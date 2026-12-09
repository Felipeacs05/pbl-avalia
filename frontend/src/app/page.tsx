import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-bg bg-[radial-gradient(ellipse_at_top,rgba(47,91,211,0.16),transparent_58%)] text-on-surface px-5 py-12 sm:px-8">
      <section className="w-full max-w-3xl bg-surface/95 border border-outline rounded-3xl shadow-2xl shadow-black/25 px-6 py-10 sm:px-12 sm:py-14 flex flex-col items-center text-center">
        <h1 className="sr-only">Avalia</h1>

        <div className="relative flex items-center justify-center overflow-hidden w-48 h-[70px] sm:w-60 sm:h-[88px] mb-8">
          <Image
            src="/logo_avalia.png"
            alt="Logo Avalia"
            width={240}
            height={240}
            priority
            className="w-48 sm:w-60 h-auto shrink-0 object-contain translate-x-[3.4%] translate-y-[2.7%] brightness-0 invert [[data-theme=light]_&]:filter-none"
          />
        </div>

        <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-on-surface-variant mb-10">
          O Avalia é um sistema completo que permite ao usuário ter uma experiência completa de como a metodologia PBL funciona, garantindo um suporte virtual e de qualidade tanto quanto aluno, tanto quanto tutor, garantindo uma experiência completa e virtual que agiliza o andamento das sessões sem perder a essência da metodologia.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 w-full sm:w-auto">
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
      </section>
    </main>
  );
}
