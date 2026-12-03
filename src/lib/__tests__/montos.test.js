import { describe, it, expect } from "vitest";
import {
  crudoDeMonto,
  partirMonto,
  textoDeMonto,
  textoDesdeCrudo,
} from "../montos";

const escribir = (texto) => {
  const partes = partirMonto(texto);
  return { visible: textoDeMonto(partes), crudo: crudoDeMonto(partes) };
};

describe("montos", () => {
  it("pone los puntos de mil mientras se escribe", () => {
    expect(escribir("1200000").visible).toBe("1.200.000");
    expect(escribir("1200000").crudo).toBe("1200000.0");
    expect(escribir("999").visible).toBe("999");
    expect(escribir("1000").visible).toBe("1.000");
  });

  it("deja escribir los centavos sin comerse la coma", () => {
    expect(escribir("1200000,").visible).toBe("1.200.000,");
    expect(escribir("1200000,5").visible).toBe("1.200.000,5");
    expect(escribir("1200000,50").crudo).toBe("1200000.50");
  });

  it("corta en dos decimales y descarta lo que no sea número", () => {
    expect(escribir("10,999").visible).toBe("10,99");
    expect(escribir("1a2b3").visible).toBe("123");
    expect(escribir("$ 1.200").visible).toBe("1.200");
  });

  it("no deja ceros a la izquierda", () => {
    expect(escribir("007").visible).toBe("7");
    expect(escribir("0").visible).toBe("0");
  });

  it("vacío es vacío, no cero", () => {
    expect(escribir("").visible).toBe("");
    expect(escribir("").crudo).toBe("");
  });

  it("vuelve de lo guardado a lo que se muestra", () => {
    expect(textoDesdeCrudo("1200000.5")).toBe("1.200.000,5");
    expect(textoDesdeCrudo("1200000.0")).toBe("1.200.000");
    expect(textoDesdeCrudo("100")).toBe("100");
    expect(textoDesdeCrudo("")).toBe("");
  });
});
