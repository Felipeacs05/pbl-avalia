// src/components/features/profile/ProfilePanel.tsx
"use client";

import React from "react";
import { useEditProfile } from "@/hooks/useEditProfile";
import { useChangePassword } from "@/hooks/useChangePassword";
import { ProfileForm } from "./ProfileForm";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { ThemeSelector } from "./ThemeSelector";

// Liga os hooks de perfil e de senha aos dois formulários da página /profile
export function ProfilePanel() {
  const { profile, saveProfile, isSaving, successMessage, error } = useEditProfile();
  const password = useChangePassword();

  return (
    <div className="w-full space-y-6">
      <ThemeSelector />

      <section className="bg-surface border border-outline p-5 sm:p-6 rounded-3xl shadow-sm">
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

      <section className="bg-surface border border-outline p-5 sm:p-6 rounded-3xl shadow-sm">
        <h2 className="text-lg font-bold text-on-surface mb-4">Alterar senha</h2>
        <ChangePasswordForm
          isSubmitting={password.isSubmitting}
          successMessage={password.successMessage}
          error={password.error}
          onSubmit={password.changePassword}
        />
      </section>
    </div>
  );
}
