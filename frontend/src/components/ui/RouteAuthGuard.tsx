"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

const PUBLIC_EXACT_ROUTES = new Set([
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
]);

const PUBLIC_PREFIX_ROUTES = ["/app/join", "/join"];

export function isPublicAppRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return true;
  if (PUBLIC_EXACT_ROUTES.has(pathname)) return true;
  return PUBLIC_PREFIX_ROUTES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Proteção global de rotas privadas no cliente:
 * impede renderização de telas autenticadas quando não há token salvo no navegador,
 * redirecionando imediatamente para a tela de login ("/login").
 */
export function RouteAuthGuard() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isPublicAppRoute(pathname)) return;
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
    }
  }, [pathname, router]);

  return null;
}
