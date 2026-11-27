// src/app/profile/page.tsx
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ProfilePanel } from "@/components/features/profile/ProfilePanel";
import { BottomTabBar } from "@/components/features/navigation/BottomTabBar";
import { HeaderBackButton } from "@/components/features/problem-details/ProblemDetailsHeader";

export default function ProfilePage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-bg p-4 pb-28 lg:p-0 lg:pb-12 lg:pl-[264px] flex justify-center lg:flex-col lg:justify-start">
      <div className="w-full max-w-md py-6 lg:max-w-none lg:py-0">
        <header className="lg:sticky lg:top-0 lg:z-40 lg:bg-surface lg:border-b lg:border-outline lg:h-16 lg:px-6 lg:flex lg:items-center lg:gap-3">
          <HeaderBackButton
            onBack={() => router.back()}
            ariaLabel="Voltar"
            className="hidden lg:flex"
          />
          <h1 className="text-2xl font-bold text-on-surface mb-6 text-center lg:mb-0 lg:text-xl lg:text-left">
            Meu perfil
          </h1>
        </header>

        <div className="lg:px-10 lg:py-8 lg:max-w-[1200px] lg:mx-auto lg:w-full">
          <ProfilePanel />
        </div>
      </div>

      <BottomTabBar activeTab="profile" />
    </main>
  );
}
