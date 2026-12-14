import { describe, expect, it } from "vitest";
import { ADMIN_LOGIN_ACCOUNT_LABEL, ADMIN_LOGIN_INTRO } from "./login-copy";

describe("login-copy admin", () => {
  it("describe la cuenta como de administrador", () => {
    expect(ADMIN_LOGIN_ACCOUNT_LABEL).toBe("CUENTA DE ADMINISTRADOR");
    expect(ADMIN_LOGIN_INTRO).toBe("Ingresá con tu cuenta de administrador.");
  });
});
