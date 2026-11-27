// src/app/profile/page.tsx
"use client";

import React from "react";
import { ProfilePanel } from "@/components/features/profile/ProfilePanel";
import { BottomTabBar } from "@/components/features/navigation/BottomTabBar";

export default function ProfilePage() {
  return (
    <main className="min-h-screen bg-bg p-4 pb-28 lg:pb-12 lg:pl-64 flex justify-center">
      <div className="w-full max-w-md py-6">
        <h1 className="text-2xl font-bold text-on-surface mb-6 text-center">Meu perfil</h1>
        <ProfilePanel />
      </div>

      <BottomTabBar activeTab="profile" />
    </main>
  );
}
