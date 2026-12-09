// src/app/verify-email/page.tsx
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { VerifyEmailPanel } from "@/components/features/email-verification/VerifyEmailPanel";

export default function VerifyEmailPage() {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/login");
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-surface-high p-4">
      <div className="relative bg-surface p-8 rounded-2xl shadow-lg flex flex-col items-center w-full max-w-md">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Voltar"
          title="Voltar"
          className="absolute top-4 left-4 flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-high hover:text-on-surface cursor-pointer"
        >
          <X size={20} aria-hidden="true" />
        </button>
        <h1 className="text-2xl font-bold text-on-surface mb-6">Verificar e-mail</h1>
        <VerifyEmailPanel />
      </div>
    </main>
  );
}
