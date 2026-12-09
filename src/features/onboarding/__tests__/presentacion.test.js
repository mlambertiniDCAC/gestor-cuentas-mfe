import { describe, it, expect } from "vitest";
import {
  CAMPO_REGULACION,
  camposSinCompletar,
  necesitaConfirmacion,
  opcionesEnCards,
  pideLaOtraOcupacion,
  regulacionesSinContestar,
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
  const CAMPOS = {
    sujeto_obligado: { input_type: "toggle" },
    persona_expuesta_politicamente: { input_type: "toggle" },
  };

  it("sin nada guardado las dos están sin contestar", () => {
    expect(regulacionesSinContestar(CAMPOS, {})).toEqual([
      CAMPO_REGULACION.SUJETO_OBLIGADO,
      CAMPO_REGULACION.EXPUESTA_POLITICAMENTE,
    ]);
  });

  it("contestar que no es contestar: false no queda pendiente", () => {
    expect(
      regulacionesSinContestar(CAMPOS, {
        [CAMPO_REGULACION.SUJETO_OBLIGADO]: false,
        [CAMPO_REGULACION.EXPUESTA_POLITICAMENTE]: false,
      })
    ).toEqual([]);
  });

  it("una contestada y la otra no deja solo la que falta", () => {
    expect(
      regulacionesSinContestar(CAMPOS, {
        [CAMPO_REGULACION.SUJETO_OBLIGADO]: true,
      })
    ).toEqual([CAMPO_REGULACION.EXPUESTA_POLITICAMENTE]);
  });

  it("una declaración que el paso no pide no se exige", () => {
    expect(
      regulacionesSinContestar(
        { sujeto_obligado: { input_type: "toggle" } },
        {}
      )
    ).toEqual([CAMPO_REGULACION.SUJETO_OBLIGADO]);
    expect(regulacionesSinContestar({}, {})).toEqual([]);
  });

  it("solo el sí pide confirmación", () => {
    expect(necesitaConfirmacion(CAMPO_REGULACION.SUJETO_OBLIGADO, true)).toBe(
      true
    );
    expect(
      necesitaConfirmacion(CAMPO_REGULACION.EXPUESTA_POLITICAMENTE, true)
    ).toBe(true);
  });

  it("el no y lo no contestado no piden confirmación", () => {
    expect(necesitaConfirmacion(CAMPO_REGULACION.SUJETO_OBLIGADO, false)).toBe(
      false
    );
    expect(
      necesitaConfirmacion(CAMPO_REGULACION.SUJETO_OBLIGADO, undefined)
    ).toBe(false);
  });

  it("un campo sin pregunta de confirmación no abre el modal", () => {
    expect(necesitaConfirmacion("ocupacion", true)).toBe(false);
  });
});

describe("la ocupación libre", () => {
  it("se pide solo cuando la ocupación elegida es Otro", () => {
    expect(pideLaOtraOcupacion({ ocupacion: "Otro" })).toBe(true);
    expect(pideLaOtraOcupacion({ ocupacion: "Comerciante" })).toBe(false);
    expect(pideLaOtraOcupacion({})).toBe(false);
  });
});

describe("campos sin completar", () => {
  const CAMPOS = {
    ocupacion: { input_type: "select", options: [] },
    sujeto_obligado: { input_type: "toggle" },
    persona_expuesta_politicamente: { input_type: "toggle" },
  };

  const CAMPOS_PF = {
    estado_civil: { input_type: "select", options: [] },
    ocupacion: { input_type: "select", options: [] },
    ocupacion_otro: { input_type: "text", max_length: 100 },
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

  it("el estado civil sin elegir falta", () => {
    expect(
      camposSinCompletar(CAMPOS_PF, {
        estado_civil: "",
        ocupacion: "Comerciante",
      })
    ).toEqual(["estado_civil"]);
  });

  it("la ocupación libre no se pide si la ocupación no es Otro", () => {
    expect(
      camposSinCompletar(CAMPOS_PF, {
        estado_civil: "Casado",
        ocupacion: "Comerciante",
        ocupacion_otro: "",
      })
    ).toEqual([]);
  });

  it("con Otro elegido, la ocupación libre vacía falta", () => {
    expect(
      camposSinCompletar(CAMPOS_PF, {
        estado_civil: "Casado",
        ocupacion: "Otro",
        ocupacion_otro: "",
      })
    ).toEqual(["ocupacion_otro"]);
  });

  it("con Otro elegido y el texto escrito no falta nada", () => {
    expect(
      camposSinCompletar(CAMPOS_PF, {
        estado_civil: "Casado",
        ocupacion: "Otro",
        ocupacion_otro: "Domador de caballos",
      })
    ).toEqual([]);
  });

  it("un paso sin campos no tiene nada pendiente", () => {
    expect(camposSinCompletar({}, {})).toEqual([]);
    expect(camposSinCompletar(undefined, undefined)).toEqual([]);
  });
});
