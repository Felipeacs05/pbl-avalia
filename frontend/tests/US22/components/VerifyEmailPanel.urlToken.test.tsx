import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { VerifyEmailPanel } from "@/components/features/email-verification/VerifyEmailPanel";
import { useEmailVerification } from "@/hooks/useEmailVerification";
import { PENDING_EMAIL, PENDING_USER, PENDING_USER_TOKEN } from "../fixtures";

vi.mock("@/hooks/useEmailVerification", () => ({
  useEmailVerification: vi.fn(),
}));

const mockedHook = vi.mocked(useEmailVerification);

describe("[US22][Blindagem] VerifyEmailPanel — link com ?token= na URL", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", PENDING_USER_TOKEN);
    localStorage.setItem("user", JSON.stringify(PENDING_USER));
    window.history.replaceState({}, "", "/verify-email?token=tok-email-link-999");
  });

  afterEach(() => {
    window.history.replaceState({}, "", "/");
  });

  it("Deve acionar verifyEmail automaticamente quando a URL traz ?token=", () => {
    const verifyEmail = vi.fn().mockResolvedValue(undefined);
    mockedHook.mockReturnValue({
      verifyEmail,
      resendVerification: vi.fn().mockResolvedValue(undefined),
      isSubmitting: false,
      successMessage: null,
      error: null,
    });

    render(<VerifyEmailPanel />);

    expect(verifyEmail).toHaveBeenCalledTimes(1);
    expect(verifyEmail).toHaveBeenCalledWith(PENDING_EMAIL, "tok-email-link-999");
  });
});
