// src/components/features/profile/ThemeSelector.tsx
"use client";

import React, { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

export type ThemeMode = "dark" | "light";
export const THEME_STORAGE_KEY = "avalia-theme";
const THEME_EVENT = "avalia-theme-change";

function subscribeTheme(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(THEME_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(THEME_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function getThemeSnapshot(): ThemeMode {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function getServerThemeSnapshot(): ThemeMode {
  return "dark";
}

export function applyTheme(mode: ThemeMode) {
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-theme", mode);
  }
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
      window.dispatchEvent(new Event(THEME_EVENT));
    }
  } catch {
    // Ignora falhas de storage (modo privado restrito)
  }
}

export function ThemeSelector() {
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);

  return (
    <section className="bg-surface border border-outline p-5 sm:p-6 lg:col-span-2 lg:rounded-[20px] lg:px-6 lg:py-4 lg:flex lg:items-center lg:justify-between lg:gap-6 rounded-3xl shadow-sm">
      <div className="mb-4 lg:mb-0">
        <h2 className="text-lg font-bold text-on-surface">Aparência</h2>
        <p className="text-xs text-on-surface-variant mt-0.5">
          Escolha entre o tema escuro ou o tema claro clássico do Avalia.
        </p>
      </div>

      <div role="group" aria-label="Selecionar tema da interface" className="grid grid-cols-2 gap-3 lg:shrink-0">
        <button
          type="button"
          onClick={() => applyTheme("dark")}
          aria-pressed={theme === "dark"}
          className={`min-h-12 lg:min-h-11 lg:h-11 flex items-center justify-center gap-2.5 px-4 lg:px-5 py-3 lg:py-0 rounded-2xl lg:rounded-full border-2 text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            theme === "dark"
              ? "bg-primary-container border-accent text-on-primary-container shadow-xs"
              : "bg-surface-high border-outline text-on-surface-variant hover:text-on-surface hover:border-outline-strong"
          }`}
        >
          <Moon size={18} aria-hidden="true" />
          <span>Escuro</span>
        </button>

        <button
          type="button"
          onClick={() => applyTheme("light")}
          aria-pressed={theme === "light"}
          className={`min-h-12 lg:min-h-11 lg:h-11 flex items-center justify-center gap-2.5 px-4 lg:px-5 py-3 lg:py-0 rounded-2xl lg:rounded-full border-2 text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            theme === "light"
              ? "bg-primary-container border-accent text-on-primary-container shadow-xs"
              : "bg-surface-high border-outline text-on-surface-variant hover:text-on-surface hover:border-outline-strong"
          }`}
        >
          <Sun size={18} aria-hidden="true" />
          <span>Claro</span>
        </button>
      </div>
    </section>
  );
}
