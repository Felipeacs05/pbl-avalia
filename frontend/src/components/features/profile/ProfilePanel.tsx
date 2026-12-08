// src/components/features/profile/ProfilePanel.tsx
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useEditProfile } from "@/hooks/useEditProfile";
import { useChangePassword } from "@/hooks/useChangePassword";
import { ProfileForm } from "./ProfileForm";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { ThemeSelector } from "./ThemeSelector";

// Liga os hooks de perfil e de senha aos dois formulários da página /profile
export function ProfilePanel() {
  const router = useRouter();
  const { profile, saveProfile, isSaving, successMessage, error } = useEditProfile();
  const password = useChangePassword();

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.removeItem("avalia:lastRole");
      sessionStorage.removeItem("pendingJoinCode");
    } catch {}
    router.replace("/login");
  };

  return (
    <div className="w-full space-y-6 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-6 lg:items-start">
      <ThemeSelector />

      <section className="bg-surface border border-outline p-5 sm:p-6 lg:p-6 rounded-3xl lg:rounded-[20px] shadow-sm">
        <h2 className="text-lg font-bold text-on-surface mb-4">Dados do perfil</h2>
        <ProfileForm
          key={profile.email || "anonymous"}
          name={profile.name}
          email={profile.email}
          photoUrl={profile.profilePictureUrl}
          isSaving={isSaving}
          successMessage={successMessage}
          error={error}
          onSubmit={saveProfile}
        />
      </section>

      <section className="bg-surface border border-outline p-5 sm:p-6 lg:p-6 rounded-3xl lg:rounded-[20px] shadow-sm">
        <h2 className="text-lg font-bold text-on-surface mb-4">Alterar senha</h2>
        <ChangePasswordForm
          isSubmitting={password.isSubmitting}
          successMessage={password.successMessage}
          error={password.error}
          onSubmit={password.changePassword}
        />
      </section>

      <section className="bg-surface border border-outline p-5 sm:p-6 lg:col-span-2 lg:rounded-[20px] lg:px-6 lg:py-4 lg:flex lg:items-center lg:justify-between lg:gap-6 rounded-3xl shadow-sm">
        <div className="mb-4 lg:mb-0">
          <h2 className="text-lg font-bold text-on-surface">Sessão</h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Encerre sua sessão atual neste dispositivo.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full lg:w-auto min-h-12 lg:min-h-11 lg:h-11 flex items-center justify-center gap-2.5 px-5 py-3 lg:py-0 rounded-2xl lg:rounded-full border border-error/40 bg-error/10 text-error hover:bg-error/20 hover:border-error/60 text-sm font-semibold transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error lg:shrink-0"
        >
          <LogOut size={18} aria-hidden="true" />
          <span>Sair da conta</span>
        </button>
      </section>
    </div>
  );
}
