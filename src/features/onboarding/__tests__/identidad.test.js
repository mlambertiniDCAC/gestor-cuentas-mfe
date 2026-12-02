import { describe, it, expect, vi } from "vitest";

const irA = vi.fn();
vi.mock("src/lib/navegar", () => ({ irA: (...a) => irA(...a) }));

const { esUrlDe4i, irAValidacion, retornoDe } =
  await import("../lib/identidad");

describe("la url de 4i", () => {
  it("acepta el dominio de 4i y sus subdominios", () => {
    expect(esUrlDe4i("https://4i4id.com/x")).toBe(true);
    expect(esUrlDe4i("https://onboarding.4i4id.com/transaction/01J")).toBe(
      true
    );
  });

  it("no acepta un dominio que solo termina parecido", () => {
    expect(esUrlDe4i("https://mi4i4id.com/x")).toBe(false);
    expect(esUrlDe4i("https://4i4id.com.evil.test/x")).toBe(false);
  });

  it("no acepta cualquier cosa", () => {
    expect(esUrlDe4i(undefined)).toBe(false);
    expect(esUrlDe4i("javascript:alert(1)")).toBe(false);
  });

  it("solo navega a una url de 4i", () => {
    irA.mockReset();
    expect(irAValidacion("https://otro.test/x")).toBe(false);
    expect(irA).not.toHaveBeenCalled();
    expect(irAValidacion("https://4i4id.com/x")).toBe(true);
    expect(irA).toHaveBeenCalledWith("https://4i4id.com/x");
  });
});

describe("el retorno de 4i", () => {
  it("sin resultado no hay nada que contar", () => {
    expect(retornoDe("")).toBeNull();
    expect(retornoDe("?otra=cosa")).toBeNull();
  });

  it("el éxito no es un error", () => {
    expect(retornoDe("?resultado=success")).toBeNull();
  });

  it("cada grupo tiene su explicación", () => {
    expect(retornoDe("?resultado=error&grupo=PERMISO_CAMARA")).toMatchObject({
      titulo: "Permisos de cámara",
      reintentable: true,
    });
  });

  it("un grupo que no conocemos cae en el mensaje genérico", () => {
    expect(retornoDe("?resultado=error&grupo=LO_QUE_SEA")).toMatchObject({
      titulo: "No pudimos validar tu identidad",
      reintentable: true,
    });
  });

  it("en revisión no se reintenta", () => {
    expect(retornoDe("?resultado=review_needed")).toMatchObject({
      titulo: "Validación en revisión",
      reintentable: false,
    });
  });
});
