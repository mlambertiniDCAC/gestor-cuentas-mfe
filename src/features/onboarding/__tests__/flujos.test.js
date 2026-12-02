import { describe, it, expect } from "vitest";
import {
  CONDICION_LEGAL,
  STEP,
  cabeceraDe,
  configDe,
  pasosDe,
  siguientePaso,
} from "../lib/flujos";

describe("pasos del alta", () => {
  it("persona física también tiene step_2: la validación de identidad", () => {
    expect(pasosDe(CONDICION_LEGAL.PF)).toEqual([
      STEP.CERO,
      STEP.UNO,
      STEP.DOS,
      STEP.FINAL,
    ]);
  });

  it("persona jurídica sí tiene step_2", () => {
    expect(pasosDe(CONDICION_LEGAL.PJ)).toEqual([
      STEP.CERO,
      STEP.UNO,
      STEP.DOS,
      STEP.FINAL,
    ]);
  });

  it("sin condición legal todavía arranca por el step_0", () => {
    expect(siguientePaso(null, [])).toBe(STEP.CERO);
  });

  it("de step_1 una física pasa a validar su identidad", () => {
    expect(siguientePaso(CONDICION_LEGAL.PF, [STEP.CERO, STEP.UNO])).toBe(
      STEP.DOS
    );
  });

  it("de step_1 una jurídica pasa a step_2", () => {
    expect(siguientePaso(CONDICION_LEGAL.PJ, [STEP.CERO, STEP.UNO])).toBe(
      STEP.DOS
    );
  });

  it("con todo completo no queda paso", () => {
    expect(
      siguientePaso(CONDICION_LEGAL.PF, [
        STEP.CERO,
        STEP.UNO,
        STEP.DOS,
        STEP.FINAL,
      ])
    ).toBeNull();
  });
});

describe("configDe", () => {
  it("el step_0 se pide al flujo compartido en minúscula", () => {
    expect(configDe(null, STEP.CERO)).toEqual({ flujo: "alta_cvu", step: 0 });
  });

  it("step_final es el número 3 del step-config", () => {
    expect(configDe(CONDICION_LEGAL.PF, STEP.FINAL)).toEqual({
      flujo: "alta_cvu_pf",
      step: 3,
    });
  });

  it("los documentos de jurídica son el número 2", () => {
    expect(configDe(CONDICION_LEGAL.PJ, STEP.DOS)).toEqual({
      flujo: "alta_cvu_pj",
      step: 2,
    });
  });
});

describe("cabecera del step_2", () => {
  it("una física valida su identidad", () => {
    expect(cabeceraDe(CONDICION_LEGAL.PF, STEP.DOS).etiqueta).toBe(
      "Validación de identidad"
    );
  });

  it("una jurídica sube documentación", () => {
    expect(cabeceraDe(CONDICION_LEGAL.PJ, STEP.DOS).etiqueta).toBe(
      "Documentación"
    );
  });

  it("el step_2 de la física es el número 2 del step-config", () => {
    expect(configDe(CONDICION_LEGAL.PF, STEP.DOS)).toEqual({
      flujo: "alta_cvu_pf",
      step: 2,
    });
  });
});
