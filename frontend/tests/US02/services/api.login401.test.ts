import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AxiosError } from "axios";
import { api } from "@/services/api";

describe("[US02][Blindagem] 401 no /auth/login não deve recarregar a tela de login", () => {
  const originalLocation = window.location;
  const originalAdapter = api.defaults.adapter;

  beforeEach(() => {
    delete (window as unknown as { location: unknown }).location;
    window.location = {
      href: "http://localhost:3000/login",
      pathname: "/login",
    } as unknown as Location;
  });

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    window.location = originalLocation;
  });

  it("Mantém window.location.href intacto quando POST /auth/login retorna 401 para o aviso de senha incorreta permanecer visível", async () => {
    api.defaults.adapter = async (config) => {
      throw new AxiosError("Unauthorized", "ERR_BAD_REQUEST", config, null, {
        status: 401,
        statusText: "Unauthorized",
        data: { message: "Credenciais inválidas." },
        headers: {},
        config,
      });
    };

    await expect(
      api.post("/auth/login", { email: "user@uefs.br", password: "wrong" })
    ).rejects.toThrow();

    expect(window.location.href).toBe("http://localhost:3000/login");
  });
});
