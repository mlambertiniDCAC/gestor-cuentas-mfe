import { describe, it, expect, vi, beforeEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";

const get = vi.fn();
const post = vi.fn();
const put = vi.fn();
vi.mock("src/lib/axiosInstance", () => ({
  default: {
    get: (...a) => get(...a),
    post: (...a) => post(...a),
    put: (...a) => put(...a),
  },
}));

const {
  default: altaReducer,
  irAPaso,
  selectPasoActual,
  selectPasoAnterior,
} = await import("../store/altaSlice");
const { default: identidadReducer } = await import("../store/identidadSlice");
const { fetchEstadoIdentidad } = await import("../store/identidadActions");
const {
  fetchDraft,
  fetchEstadoAlta,
  fetchStepConfig,
  guardarPaso,
  iniciarAlta,
} = await import("../store/altaActions");

const makeStore = () => configureStore({ reducer: { alta: altaReducer } });

const makeStoreConIdentidad = () =>
  configureStore({
    reducer: { alta: altaReducer, identidad: identidadReducer },
  });

describe("iniciarAlta (step_0)", () => {
  beforeEach(() => post.mockReset());

  it("manda tipo_flujo, step y value, que es el contrato del POST del draft", async () => {
    post.mockResolvedValueOnce({
      data: { data: { status: "EN_PROGRESO", completed_steps: ["step_0"] } },
    });
    const store = makeStore();
    await store.dispatch(iniciarAlta({ sujetoId: "38", condicionLegal: "PF" }));
    expect(post).toHaveBeenCalledWith("/v1/onboarding/compliance/38/draft", {
      tipo_flujo: "ALTA_CVU",
      step: "step_0",
      value: { condicion_legal: "PF" },
    });
    expect(store.getState().alta.condicionLegal).toBe("PF");
    expect(store.getState().alta.completados).toEqual(["step_0"]);
  });

  it("guarda el error cuando el gateway rechaza", async () => {
    post.mockRejectedValueOnce({
      response: { status: 403, data: { message: "no sos persona del sujeto" } },
    });
    const store = makeStore();
    await store.dispatch(iniciarAlta({ sujetoId: "38", condicionLegal: "PF" }));
    expect(store.getState().alta).toMatchObject({
      guardadoStatus: "failed",
      guardadoError: "no sos persona del sujeto",
    });
  });
});

describe("guardarPaso", () => {
  beforeEach(() => put.mockReset());

  it("manda flujo, step y data, que es el contrato del PUT del draft", async () => {
    put.mockResolvedValueOnce({
      data: {
        data: { status: "EN_PROGRESO", completed_steps: ["step_0", "step_1"] },
      },
    });
    const store = makeStore();
    await store.dispatch(
      guardarPaso({
        sujetoId: "38",
        condicionLegal: "PF",
        step: "step_1",
        data: {
          ocupacion: "Comerciante",
          sujeto_obligado: false,
          persona_expuesta_politicamente: false,
        },
      })
    );
    expect(put).toHaveBeenCalledWith("/v1/onboarding/compliance/38/draft", {
      flujo: "ALTA_CVU_PF",
      step: "step_1",
      data: {
        ocupacion: "Comerciante",
        sujeto_obligado: false,
        persona_expuesta_politicamente: false,
      },
    });
    expect(store.getState().alta.completados).toEqual(["step_0", "step_1"]);
  });

  it("el flujo de una jurídica es ALTA_CVU_PJ", async () => {
    put.mockResolvedValueOnce({ data: { data: { completed_steps: [] } } });
    const store = makeStore();
    await store.dispatch(
      guardarPaso({
        sujetoId: "38",
        condicionLegal: "PJ",
        step: "step_1",
        data: { tipo_societario: "SRL" },
      })
    );
    expect(put.mock.calls[0][1].flujo).toBe("ALTA_CVU_PJ");
  });

  it("con archivos manda multipart con un campo por código de documento", async () => {
    put.mockResolvedValueOnce({ data: { data: { completed_steps: [] } } });
    const store = makeStore();
    const file = new File(["x"], "estatuto.pdf", { type: "application/pdf" });
    await store.dispatch(
      guardarPaso({
        sujetoId: "38",
        condicionLegal: "PJ",
        step: "step_2",
        data: {},
        archivos: [{ codigo: "estatuto_social", file }],
      })
    );
    const cuerpo = put.mock.calls[0][1];
    expect(cuerpo).toBeInstanceOf(FormData);
    expect(cuerpo.get("flujo")).toBe("ALTA_CVU_PJ");
    expect(cuerpo.get("step")).toBe("step_2");
    expect(cuerpo.get("data")).toBe("{}");
    expect(cuerpo.get("estatuto_social")).toBe(file);
  });
});

describe("fetchDraft", () => {
  beforeEach(() => get.mockReset());

  it("retoma la condición legal y el tipo societario de lo ya cargado", async () => {
    get.mockResolvedValueOnce({
      data: {
        data: {
          id: 7,
          status: "EN_PROGRESO",
          completed_steps: ["step_0", "step_1"],
          form_values: {
            step_0: { condicion_legal: "PJ" },
            step_1: { tipo_societario: "SA" },
          },
        },
      },
    });
    const store = makeStore();
    await store.dispatch(fetchDraft({ sujetoId: "38" }));
    expect(store.getState().alta).toMatchObject({
      condicionLegal: "PJ",
      tipoSocietario: "SA",
      completados: ["step_0", "step_1"],
    });
    expect(selectPasoActual(store.getState())).toBe("step_2");
  });

  it("sin draft todavía arranca por el step_0 y no se queda cargando", async () => {
    get.mockRejectedValueOnce({ response: { status: 404, data: {} } });
    const store = makeStore();
    await store.dispatch(fetchDraft({ sujetoId: "38" }));
    expect(store.getState().alta.draftStatus).toBe("succeeded");
    expect(selectPasoActual(store.getState())).toBe("step_0");
  });

  it("pide el draft por el tipo de flujo, que el back exige", async () => {
    get.mockResolvedValueOnce({ data: { data: null } });
    await makeStore().dispatch(fetchDraft({ sujetoId: "38" }));
    expect(get).toHaveBeenCalledWith("/v1/onboarding/compliance/38/drafts", {
      params: { form_type: "ALTA_CVU" },
    });
  });

  it("un error que no es 404 no borra lo que ya estaba completado", async () => {
    const store = makeStore();
    get.mockResolvedValueOnce({
      data: {
        data: {
          completed_steps: ["step_0", "step_1"],
          form_values: { step_0: { condicion_legal: "PF" } },
        },
      },
    });
    await store.dispatch(fetchDraft({ sujetoId: "38" }));

    get.mockRejectedValueOnce({ response: { status: 400, data: {} } });
    await store.dispatch(fetchDraft({ sujetoId: "38" }));

    expect(store.getState().alta.completados).toEqual(["step_0", "step_1"]);
  });
});

describe("fetchStepConfig", () => {
  beforeEach(() => get.mockReset());

  it("pide el step-config con el flujo y el número del paso", async () => {
    get.mockResolvedValueOnce({
      data: { data: { ocupacion: { input_type: "select", options: [] } } },
    });
    const store = makeStore();
    await store.dispatch(
      fetchStepConfig({ condicionLegal: "PF", step: "step_1" })
    );
    expect(get).toHaveBeenCalledWith("/v1/onboarding/compliance/steps", {
      params: { flujo: "alta_cvu_pf", step: 1 },
    });
    expect(store.getState().alta.campos["PF:step_1"]).toHaveProperty(
      "ocupacion"
    );
  });

  it("los documentos se piden filtrados por tipo societario", async () => {
    get.mockResolvedValueOnce({ data: { data: {} } });
    const store = makeStore();
    await store.dispatch(
      fetchStepConfig({
        condicionLegal: "PJ",
        step: "step_2",
        tipoSocietario: "SOCH",
      })
    );
    expect(get.mock.calls[0][1].params).toEqual({
      flujo: "alta_cvu_pj",
      step: 2,
      tipo_societario: "SOCH",
    });
  });
});

describe("fetchEstadoAlta", () => {
  beforeEach(() => get.mockReset());

  it("guarda el estado y los datos de firma", async () => {
    get.mockResolvedValueOnce({
      data: {
        data: {
          estado: "en_revision",
          firma: {
            es_firmante: true,
            quorum: { minimo_requerido: 1, total_firmantes: 2 },
            firmantes: [],
          },
        },
      },
    });
    const store = makeStore();
    await store.dispatch(fetchEstadoAlta({ sujetoId: "38" }));
    expect(store.getState().alta.estado).toBe("en_revision");
    expect(store.getState().alta.firma.es_firmante).toBe(true);
  });
});

describe("volver a un paso ya completado", () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    put.mockReset();
  });

  const conDraftPf = async (store) => {
    get.mockResolvedValueOnce({
      data: {
        data: {
          completed_steps: ["step_0", "step_1"],
          form_values: {
            step_0: { condicion_legal: "PF" },
            step_1: { ocupacion: "Comerciante" },
          },
        },
      },
    });
    await store.dispatch(fetchDraft({ sujetoId: "38" }));
  };

  it("el paso actual sigue siendo el primero sin completar", async () => {
    const store = makeStore();
    await conDraftPf(store);
    expect(selectPasoActual(store.getState())).toBe("step_2");
  });

  it("irAPaso muestra un paso que ya estaba completo", async () => {
    const store = makeStore();
    await conDraftPf(store);
    store.dispatch(irAPaso("step_0"));
    expect(selectPasoActual(store.getState())).toBe("step_0");
  });

  it("ignora un paso que no pertenece al flujo", async () => {
    const store = makeStore();
    await conDraftPf(store);
    store.dispatch(irAPaso("step_9"));
    expect(selectPasoActual(store.getState())).toBe("step_2");
  });

  it("el paso anterior sale del flujo y el step_0 no tiene", async () => {
    const store = makeStore();
    await conDraftPf(store);
    expect(selectPasoAnterior(store.getState())).toBe("step_1");
    store.dispatch(irAPaso("step_2"));
    expect(selectPasoAnterior(store.getState())).toBe("step_1");
    store.dispatch(irAPaso("step_1"));
    expect(selectPasoAnterior(store.getState())).toBe("step_0");
    store.dispatch(irAPaso("step_0"));
    expect(selectPasoAnterior(store.getState())).toBeNull();
  });

  it("guardar un paso avanza al siguiente del flujo, no al primero sin completar", async () => {
    const store = makeStore();
    await conDraftPf(store);
    store.dispatch(irAPaso("step_1"));
    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    await store.dispatch(
      guardarPaso({
        sujetoId: "38",
        condicionLegal: "PF",
        step: "step_1",
        data: { ocupacion: "Monotributista" },
      })
    );
    expect(store.getState().alta.pasoElegido).toBe("step_2");
    expect(selectPasoActual(store.getState())).toBe("step_2");
  });

  it("volver al step_0 y confirmar la misma condici\u00f3n sigue por el step_1, sin saltear", async () => {
    const store = makeStore();
    await conDraftPf(store);
    store.dispatch(irAPaso("step_0"));
    post.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    await store.dispatch(iniciarAlta({ sujetoId: "38", condicionLegal: "PF" }));

    expect(selectPasoActual(store.getState())).toBe("step_1");
  });

  it("cambiar de condición legal tira lo cargado para la otra", async () => {
    const store = makeStore();
    await conDraftPf(store);
    get.mockResolvedValueOnce({
      data: { data: { ocupacion: { input_type: "select", options: [] } } },
    });
    await store.dispatch(
      fetchStepConfig({ condicionLegal: "PF", step: "step_1" })
    );
    expect(store.getState().alta.campos["PF:step_1"]).toHaveProperty(
      "ocupacion"
    );

    store.dispatch(irAPaso("step_0"));
    post.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0"] } },
    });
    await store.dispatch(iniciarAlta({ sujetoId: "38", condicionLegal: "PJ" }));

    expect(store.getState().alta).toMatchObject({
      condicionLegal: "PJ",
      formValues: {},
      tipoSocietario: null,
      completados: ["step_0"],
    });
    expect(store.getState().alta.campos["PJ:step_1"]).toBeUndefined();
    expect(selectPasoActual(store.getState())).toBe("step_1");
  });

  it("repetir la misma condición legal no borra lo ya cargado", async () => {
    const store = makeStore();
    await conDraftPf(store);
    store.dispatch(irAPaso("step_0"));
    post.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    await store.dispatch(iniciarAlta({ sujetoId: "38", condicionLegal: "PF" }));
    expect(store.getState().alta.formValues.step_1).toEqual({
      ocupacion: "Comerciante",
    });
    expect(selectPasoActual(store.getState())).toBe("step_1");
  });
});

describe("el paso de identidad de una física", () => {
  beforeEach(() => get.mockReset());

  const conDraftPf = async (store) => {
    get.mockResolvedValueOnce({
      data: {
        data: {
          completed_steps: ["step_0", "step_1"],
          form_values: { step_0: { condicion_legal: "PF" } },
        },
      },
    });
    await store.dispatch(fetchDraft({ sujetoId: "38" }));
  };

  it("sin validar, el alta se para en el paso de identidad", async () => {
    const store = makeStoreConIdentidad();
    await conDraftPf(store);
    get.mockResolvedValueOnce({ data: { validada: false } });
    await store.dispatch(fetchEstadoIdentidad());
    expect(selectPasoActual(store.getState())).toBe("step_2");
  });

  it("ya validada, el paso se da por hecho y sigue en los términos", async () => {
    const store = makeStoreConIdentidad();
    await conDraftPf(store);
    get.mockResolvedValueOnce({ data: { validada: true } });
    await store.dispatch(fetchEstadoIdentidad());
    expect(selectPasoActual(store.getState())).toBe("step_final");
  });

  it("el back nunca completa el step_2 de una física: no está en el draft", async () => {
    const store = makeStoreConIdentidad();
    await conDraftPf(store);
    expect(store.getState().alta.completados).not.toContain("step_2");
  });

  it("la identidad validada no le adelanta el paso a una jurídica", async () => {
    const store = makeStoreConIdentidad();
    get.mockResolvedValueOnce({
      data: {
        data: {
          completed_steps: ["step_0", "step_1"],
          form_values: {
            step_0: { condicion_legal: "PJ" },
            step_1: { tipo_societario: "SA" },
          },
        },
      },
    });
    await store.dispatch(fetchDraft({ sujetoId: "38" }));
    get.mockResolvedValueOnce({ data: { validada: true } });
    await store.dispatch(fetchEstadoIdentidad());
    expect(selectPasoActual(store.getState())).toBe("step_2");
  });
});
