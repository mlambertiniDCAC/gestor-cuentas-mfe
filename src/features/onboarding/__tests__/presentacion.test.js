import { describe, it, expect } from "vitest";
import {
  CAMPO_REGULACION,
  REGULACION,
  alternarRegulacion,
  camposSinCompletar,
  opcionesEnCards,
  regulacionAConfirmar,
  regulacionesAValores,
  valoresARegulaciones,
} from "../lib/presentacion";

describe("opciones en cards", () => {
  it("le pone la copy nuestra a lo que manda el back", () => {
    const [pf, pj] = opcionesEnCards("condicion_legal", [
      { value: "PF", label: "Persona Física" },
      { value: "PJ", label: "Persona Jurídica" },
    ]);
    expect(pf.label).toBe("Persona Humana");
    expect(pf.description).toContain("profesionales independientes");
    expect(pj.description).toContain("S.R.L.");
  });

  it("un value que no conocemos se queda con el label del back", () => {
    const [opcion] = opcionesEnCards("tipo_societario", [
      { value: "SAS", label: "Sociedad por Acciones Simplificada" },
    ]);
    expect(opcion.label).toBe("Sociedad por Acciones Simplificada");
  });

  it("el back define el orden y qué opciones hay", () => {
    const valores = opcionesEnCards("tipo_societario", [
      { value: "SOCH", label: "Sociedad de Hecho" },
      { value: "SA", label: "Sociedad Anónima" },
    ]).map((opcion) => opcion.value);
    expect(valores).toEqual(["SOCH", "SA"]);
  });
});

describe("regulaciones", () => {
  it("sin nada guardado todavía no hay nada elegido", () => {
    expect(valoresARegulaciones({})).toEqual([]);
  });

  it("los dos en false son 'ninguna'", () => {
    expect(
      valoresARegulaciones({
        [CAMPO_REGULACION.SUJETO_OBLIGADO]: false,
        [CAMPO_REGULACION.EXPUESTA_POLITICAMENTE]: false,
      })
    ).toEqual([REGULACION.NINGUNA]);
  });

  it("vuelve de los toggles guardados a la selección", () => {
    expect(
      valoresARegulaciones({
        [CAMPO_REGULACION.SUJETO_OBLIGADO]: true,
        [CAMPO_REGULACION.EXPUESTA_POLITICAMENTE]: false,
      })
    ).toEqual([REGULACION.SUJETO_OBLIGADO]);
  });

  it("'ninguna' manda los dos toggles en false", () => {
    expect(regulacionesAValores([REGULACION.NINGUNA])).toEqual({
      [CAMPO_REGULACION.SUJETO_OBLIGADO]: false,
      [CAMPO_REGULACION.EXPUESTA_POLITICAMENTE]: false,
    });
  });

  it("marcar 'ninguna' desmarca las otras", () => {
    expect(
      alternarRegulacion(
        [REGULACION.SUJETO_OBLIGADO],
        [REGULACION.SUJETO_OBLIGADO, REGULACION.NINGUNA]
      )
    ).toEqual([REGULACION.NINGUNA]);
  });

  it("marcar una regulación desmarca 'ninguna'", () => {
    expect(
      alternarRegulacion(
        [REGULACION.NINGUNA],
        [REGULACION.NINGUNA, REGULACION.EXPUESTA_POLITICAMENTE]
      )
    ).toEqual([REGULACION.EXPUESTA_POLITICAMENTE]);
  });

  it("las dos regulaciones conviven", () => {
    expect(
      alternarRegulacion(
        [REGULACION.SUJETO_OBLIGADO],
        [REGULACION.SUJETO_OBLIGADO, REGULACION.EXPUESTA_POLITICAMENTE]
      )
    ).toEqual([REGULACION.SUJETO_OBLIGADO, REGULACION.EXPUESTA_POLITICAMENTE]);
  });

  it("destildar 'ninguna' deja la selección vacía", () => {
    expect(alternarRegulacion([REGULACION.NINGUNA], [])).toEqual([]);
  });

  it("marcar sujeto obligado o PEP pide confirmación", () => {
    expect(regulacionAConfirmar([], [REGULACION.SUJETO_OBLIGADO])).toBe(
      REGULACION.SUJETO_OBLIGADO
    );
    expect(regulacionAConfirmar([], [REGULACION.EXPUESTA_POLITICAMENTE])).toBe(
      REGULACION.EXPUESTA_POLITICAMENTE
    );
  });

  it("'ninguna' y desmarcar no piden confirmación", () => {
    expect(regulacionAConfirmar([], [REGULACION.NINGUNA])).toBeNull();
    expect(regulacionAConfirmar([REGULACION.SUJETO_OBLIGADO], [])).toBeNull();
  });
});

describe("campos sin completar", () => {
  const CAMPOS = {
    ocupacion: { input_type: "select", options: [] },
    sujeto_obligado: { input_type: "toggle" },
    persona_expuesta_politicamente: { input_type: "toggle" },
  };

  it("un select vac\u00edo cuenta como sin completar", () => {
    expect(camposSinCompletar(CAMPOS, { ocupacion: "" })).toEqual([
      "ocupacion",
    ]);
  });

  it("con el campo elegido no falta nada", () => {
    expect(camposSinCompletar(CAMPOS, { ocupacion: "Comerciante" })).toEqual(
      []
    );
  });

  it("las regulaciones no entran: tienen su propia pregunta", () => {
    expect(camposSinCompletar(CAMPOS, { ocupacion: "Comerciante" })).toEqual(
      []
    );
    expect(
      camposSinCompletar({ sujeto_obligado: { input_type: "toggle" } }, {})
    ).toEqual([]);
  });

  it("un toggle en false es una respuesta, no un vac\u00edo", () => {
    expect(
      camposSinCompletar(
        { terminos_condiciones_aceptado: { input_type: "toggle" } },
        { terminos_condiciones_aceptado: false }
      )
    ).toEqual([]);
  });

  it("un paso sin campos no tiene nada pendiente", () => {
    expect(camposSinCompletar({}, {})).toEqual([]);
    expect(camposSinCompletar(undefined, undefined)).toEqual([]);
  });
});
