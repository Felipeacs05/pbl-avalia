// src/hooks/useEditProfile.ts
// Edição de nome e foto (US23): parte do usuário salvo pelo login e mantém a sessão em sincronia
import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { profileService } from "@/services/profileService";
import { validateProfilePhoto } from "@/utils/profilePhoto";
import type { UpdateProfileRequest, UserProfile } from "@/types/profile";

const PROFILE_SAVED_MESSAGE = "Perfil atualizado com sucesso.";
const NAME_REQUIRED_MESSAGE = "Informe o nome.";
const DEFAULT_ERROR_MESSAGE = "Não foi possível salvar o perfil. Tente novamente.";
const USER_STORAGE_EVENT = "avalia-user-change";

const EMPTY_PROFILE: UserProfile = { name: "", email: "" };
let cachedRawUser: string | null | undefined = undefined;
let cachedParsedUser: UserProfile = EMPTY_PROFILE;

function readStoredUser(): UserProfile {
  if (typeof window === "undefined") return EMPTY_PROFILE;
  const raw = localStorage.getItem("user");
  if (raw === cachedRawUser) return cachedParsedUser;
  cachedRawUser = raw;
  try {
    cachedParsedUser = { name: "", email: "", ...JSON.parse(raw ?? "{}") };
  } catch {
    cachedParsedUser = EMPTY_PROFILE;
  }
  return cachedParsedUser;
}

function getServerUserSnapshot(): UserProfile {
  return EMPTY_PROFILE;
}

function subscribeStoredUser(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(USER_STORAGE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(USER_STORAGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function useEditProfile() {
  const router = useRouter();
  const profile = useSyncExternalStore(
    subscribeStoredUser,
    readStoredUser,
    getServerUserSnapshot
  );
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function saveProfile({ name, photo }: UpdateProfileRequest): Promise<void> {
    setSuccessMessage(null);
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError(NAME_REQUIRED_MESSAGE);
      return;
    }
    const photoError = photo ? validateProfilePhoto(photo) : null;
    if (photoError) {
      setError(photoError);
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      const updated = await profileService.updateProfile({ name: trimmedName, photo });
      // Mantém id e e-mail da sessão; o backend devolve nome e foto atualizados
      const merged = { ...readStoredUser(), ...updated };
      localStorage.setItem("user", JSON.stringify(merged));
      window.dispatchEvent(new Event(USER_STORAGE_EVENT));
      setSuccessMessage(PROFILE_SAVED_MESSAGE);
    } catch (err) {
      const { status, message } = (err ?? {}) as { status?: number; message?: string };
      setError(message || DEFAULT_ERROR_MESSAGE);
      // Token revogado (senha trocada em outro lugar): o authFetch não trata 401 sozinho
      if (status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.dispatchEvent(new Event(USER_STORAGE_EVENT));
        router.push("/login");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return { profile, saveProfile, isSaving, successMessage, error };
}
