import { describe, it, expect } from "vitest";
import {
  COMPLIANCE_ESTADO,
  admiteCarga,
  mensajeDeEstado,
  pickSujetoActivo,
  puedeOperar,
} from "../lib/estados";

describe("estados del compliance", () => {
  it("son los ocho que declara ms-compliance", () => {
    expect(Object.values(COMPLIANCE_ESTADO)).toEqual([
      "sin_solicitud",
      "en_progreso",
      "en_revision",
      "aceptado_sin_firma",
      "aceptado",
      "rechazado",
      "bloqueado",
      "eliminado",
    ]);
  });

  it("solo aceptado habilita operar", () => {
    expect(puedeOperar("aceptado")).toBe(true);
    expect(puedeOperar("aceptado_sin_firma")).toBe(false);
    expect(puedeOperar("en_revision")).toBe(false);
    expect(puedeOperar(null)).toBe(false);
  });

  it("solo sin_solicitud y en_progreso admiten cargar el alta", () => {
    expect(admiteCarga("sin_solicitud")).toBe(true);
    expect(admiteCarga("en_progreso")).toBe(true);
    expect(admiteCarga("en_revision")).toBe(false);
    expect(admiteCarga("rechazado")).toBe(false);
  });

  it("tiene un mensaje para cada estado y un default", () => {
    Object.values(COMPLIANCE_ESTADO).forEach((estado) => {
      expect(mensajeDeEstado(estado)).toBeTruthy();
    });
    expect(mensajeDeEstado("inventado")).toContain("No pudimos determinar");
  });
});

describe("pickSujetoActivo", () => {
  it("prefiere el aceptado sobre cualquier otro", () => {
    const elegido = pickSujetoActivo([
      { sujetoId: "1", estado: "en_progreso" },
      { sujetoId: "2", estado: "aceptado" },
    ]);
    expect(elegido.sujetoId).toBe("2");
  });

  it("si no hay aceptado prefiere el que admite carga", () => {
    const elegido = pickSujetoActivo([
      { sujetoId: "1", estado: "rechazado" },
      { sujetoId: "2", estado: "en_progreso" },
    ]);
    expect(elegido.sujetoId).toBe("2");
  });

  it("si ninguno sirve devuelve el primero", () => {
    const elegido = pickSujetoActivo([
      { sujetoId: "1", estado: "rechazado" },
      { sujetoId: "2", estado: "bloqueado" },
    ]);
    expect(elegido.sujetoId).toBe("1");
  });

  it("devuelve null sin sujetos", () => {
    expect(pickSujetoActivo([])).toBeNull();
    expect(pickSujetoActivo(undefined)).toBeNull();
  });
});
