// src/components/features/email-verification/VerifyEmailPanel.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { useEmailVerification } from "@/hooks/useEmailVerification";
import { getLoggedUserProfile } from "@/services/authFetch";
import { VerifyEmailForm } from "./VerifyEmailForm";

// Quem chega aqui já está logado (o interceptor do 403 manda o usuário pendente para esta tela)
// ou chegou pelo link do e-mail (?token=...).
export function VerifyEmailPanel() {
  const [email, setEmail] = useState("");
  const { verifyEmail, resendVerification, isSubmitting, successMessage, error } = useEmailVerification();
  const autoVerifiedRef = useRef(false);

  useEffect(() => {
    const profileEmail = getLoggedUserProfile()?.email ?? "";
    setEmail(profileEmail);

    if (autoVerifiedRef.current || typeof window === "undefined") return;
    const tokenFromUrl = new URLSearchParams(window.location.search).get("token")?.trim();
    if (tokenFromUrl) {
      autoVerifiedRef.current = true;
      void verifyEmail(profileEmail, tokenFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <VerifyEmailForm
      email={email}
      isSubmitting={isSubmitting}
      successMessage={successMessage}
      error={error}
      onVerify={(code) => verifyEmail(email, code)}
      onResend={() => resendVerification(email)}
    />
  );
}
