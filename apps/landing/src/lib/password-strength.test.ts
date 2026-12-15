import { describe, expect, it } from "vitest";
import { isPasswordValid } from "./auth-constants";
import {
  passwordRulesAnnouncement,
  passwordRulesMet,
  passwordStrength,
} from "./password-strength";

describe("passwordStrength", () => {
  it("vacía no muestra medidor", () => {
    expect(passwordStrength("")).toBe("vacia");
  });

  it("7 caracteres con número es débil", () => {
    expect(passwordStrength("abcdef1")).toBe("debil");
  });

  it("8 caracteres sin número es débil", () => {
    expect(passwordStrength("abcdefgh")).toBe("debil");
  });

  it("8 caracteres con número es aceptable", () => {
    expect(passwordStrength("abcdefg1")).toBe("aceptable");
  });

  it("12 caracteres con número es fuerte", () => {
    expect(passwordStrength("abcdefghij11")).toBe("fuerte");
  });

  it("11 caracteres con número sigue siendo aceptable", () => {
    expect(passwordStrength("abcdefghij1")).toBe("aceptable");
  });
});

describe("passwordRulesMet", () => {
  it("coincide con isPasswordValid en los bordes", () => {
    for (const value of ["abcdef1", "abcdefgh", "abcdefg1", "12345678", ""]) {
      const met = passwordRulesMet(value);
      expect(met.longitud && met.numero).toBe(isPasswordValid(value));
    }
  });
});

describe("passwordRulesAnnouncement", () => {
  it("anuncia según las reglas cumplidas", () => {
    expect(passwordRulesAnnouncement(passwordRulesMet("a"))).toBe(
      "Faltan los 2 requisitos.",
    );
    expect(passwordRulesAnnouncement(passwordRulesMet("abcdefgh"))).toBe(
      "Falta 1 requisito: al menos un número.",
    );
    expect(passwordRulesAnnouncement(passwordRulesMet("abc1"))).toBe(
      "Falta 1 requisito: al menos 8 caracteres.",
    );
    expect(passwordRulesAnnouncement(passwordRulesMet("abcdefg1"))).toBe(
      "La contraseña cumple los 2 requisitos.",
    );
  });
});
