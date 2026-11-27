// src/components/ui/ThemeProvider.tsx
"use client";

import { useLayoutEffect } from "react";
import { THEME_STORAGE_KEY } from "../features/profile/ThemeSelector";

const THEME_EVENT = "avalia-theme-change";

function syncThemeFromStorage() {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    const mode = stored === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", mode);
    window.dispatchEvent(new Event(THEME_EVENT));
  } catch {
    document.documentElement.setAttribute("data-theme", "dark");
  }
}

export function ThemeProvider() {
  useLayoutEffect(() => {
    syncThemeFromStorage();
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) {
        syncThemeFromStorage();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}
