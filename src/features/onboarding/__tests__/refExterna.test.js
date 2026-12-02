import { describe, it, expect } from "vitest";
import {
  esCuitValido,
  normalizarCuit,
  refExternaDeCuit,
} from "../lib/refExterna";

describe("CUIT", () => {
  it("saca guiones, puntos y espacios", () => {
    expect(normalizarCuit("20-44560910-3")).toBe("20445609103");
    expect(normalizarCuit(" 27.22826019.9 ")).toBe("27228260199");
  });

  it("acepta un CUIT con dígito verificador correcto", () => {
    expect(esCuitValido("20-44560910-3")).toBe(true);
    expect(esCuitValido("27228260199")).toBe(true);
    expect(esCuitValido("30712345671")).toBe(true);
  });

  it("rechaza el dígito verificador equivocado", () => {
    expect(esCuitValido("20445609104")).toBe(false);
  });

  it("rechaza lo que no tiene once dígitos", () => {
    expect(esCuitValido("2044560910")).toBe(false);
    expect(esCuitValido("")).toBe(false);
    expect(esCuitValido(null)).toBe(false);
  });

  it("la ref_externa es el CUIT sin separadores", () => {
    expect(refExternaDeCuit("20-44560910-3")).toBe("20445609103");
  });
});
