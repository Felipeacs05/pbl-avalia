import { LoginAuth } from "@/components/features/auth/LoginAuth";

// src/app/page.tsx (AQUI É O LOGIN)

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-bg text-on-surface p-4">
      <div className="bg-surface border border-outline p-8 rounded-3xl shadow-xl flex flex-col items-center w-full max-w-md">
        <h1 className="text-2xl font-bold text-on-surface mb-6 tracking-tight">Acessar Conta</h1>


        <LoginAuth />
      </div>
    </main>
  );
}