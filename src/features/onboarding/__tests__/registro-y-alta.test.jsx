import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import { ThemeProvider } from "styled-components";
import { lightTheme } from "../../../assets/themes";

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
vi.mock("../../../lib/axiosInstance", () => ({
  default: {
    get: (...a) => get(...a),
    post: (...a) => post(...a),
    put: (...a) => put(...a),
  },
}));

const { rootReducer } = await import("../../../store/store");
const { default: RegistroPage } = await import("../pages/RegistroPage");
const { default: AltaContainer } = await import("../pages/AltaContainer");

const CUIT_VALIDO = "20-44560910-3";
const REF_EXTERNA = "20445609103";

const CAMPOS_STEP_0 = {
  condicion_legal: {
    input_type: "switch",
    options: [
      { value: "PF", label: "Persona Física" },
      { value: "PJ", label: "Persona Jurídica" },
    ],
  },
};

const CAMPOS_STEP_1_PF = {
  ocupacion: {
    input_type: "select",
    options: [{ value: "Comerciante", label: "Comerciante" }],
  },
  sujeto_obligado: { input_type: "toggle" },
  persona_expuesta_politicamente: { input_type: "toggle" },
};

const CAMPOS_STEP_FINAL = {
  terminos_condiciones_aceptado: { input_type: "toggle" },
};

const CAMPOS_STEP_1_PJ = {
  tipo_societario: {
    input_type: "switch",
    options: [{ value: "SOCH", label: "Sociedad de Hecho" }],
  },
};

const CAMPOS_STEP_2_SOCH = {
  SOCH: {
    input_type: "file",
    options: [
      { value: "contrato_social_privado", label: "Contrato Social Privado" },
      { value: "estados_contables", label: "Estados Contables" },
      { value: "dni_socios", label: "DNI de Socios" },
    ],
  },
  condicional_pep: {
    input_type: "file",
    options: [{ value: "documentacion_pep", label: "Documentación PEP" }],
  },
};

const renderCon = (Componente, preloadedState) => {
  const store = configureStore({ reducer: rootReducer, preloadedState });
  render(
    <Provider store={store}>
      <MemoryRouter>
        <ThemeProvider theme={lightTheme}>
          <Componente />
        </ThemeProvider>
      </MemoryRouter>
    </Provider>
  );
  return store;
};

const sesionCon = (sujetos) => ({
  auth: {
    token: "t",
    sujetoId: sujetos[0]?.sujetoId ?? null,
    status: "idle",
    error: null,
    needsOnboarding: false,
    sesionEnOnboarding: false,
  },
  onboarding: {
    sujetos,
    status: "succeeded",
    error: null,
    registroStatus: "idle",
    registroError: null,
  },
});

const draft = (completados, formValues) => ({
  data: {
    data: {
      id: 1,
      status: "EN_PROGRESO",
      completed_steps: completados,
      form_values: formValues,
    },
  },
});

const responder = (mapa) => {
  get.mockImplementation((url, config) => {
    if (url.includes("/steps")) {
      const clave = `steps:${config.params.flujo}:${config.params.step}`;
      return Promise.resolve({ data: { data: mapa[clave] ?? {} } });
    }
    if (url.includes("/drafts")) {
      return Promise.resolve(mapa.draft ?? draft([], {}));
    }
    if (url === "/v1/onboarding/compliance") {
      return Promise.resolve({ data: mapa.sujetos ?? [] });
    }
    if (url === "/v1/identidad/me") {
      return Promise.resolve({
        data: {
          validada: false,
          validada_en: null,
          validacion_en_curso: false,
        },
      });
    }
    return Promise.resolve({ data: {} });
  });
};

beforeEach(() => {
  get.mockReset();
  post.mockReset();
  put.mockReset();
});

describe("registro dentro del MFE", () => {
  it("abre el alta con el CUIT como ref_externa, sin salir del MFE", async () => {
    post.mockResolvedValueOnce({ data: { token: "tok-registro" } });
    responder({});
    const abrir = vi.spyOn(window, "open").mockReturnValue(null);
    const store = renderCon(() => (
      <RegistroPage onIrALogin={() => {}} onVolver={() => {}} />
    ));

    fireEvent.change(screen.getByLabelText("Mail"), {
      target: { value: "nueva@ejemplo.com" },
    });
    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Ana" },
    });
    fireEvent.change(screen.getByLabelText("Apellido"), {
      target: { value: "Pérez" },
    });
    fireEvent.change(screen.getByLabelText("CUIT o CUIL"), {
      target: { value: CUIT_VALIDO },
    });
    fireEvent.click(screen.getByRole("button", { name: "Crear mi cuenta" }));

    await waitFor(() =>
      expect(store.getState().auth.token).toBe("tok-registro")
    );
    expect(post).toHaveBeenCalledWith("/v1/auth/onboarding", {
      mail: "nueva@ejemplo.com",
      sujetoId: REF_EXTERNA,
      nombre: "Ana",
      apellido: "Pérez",
    });
    expect(abrir).not.toHaveBeenCalled();
    abrir.mockRestore();
  });

  it("no manda el alta con un CUIT inválido", async () => {
    responder({});
    renderCon(() => <RegistroPage onIrALogin={() => {}} onVolver={() => {}} />);
    fireEvent.change(screen.getByLabelText("Mail"), {
      target: { value: "nueva@ejemplo.com" },
    });
    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Ana" },
    });
    fireEvent.change(screen.getByLabelText("Apellido"), {
      target: { value: "Pérez" },
    });
    fireEvent.change(screen.getByLabelText("CUIT o CUIL"), {
      target: { value: "20445609104" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Crear mi cuenta" }));
    expect(await screen.findByText("El CUIT o CUIL no es válido")).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });

  it("cuenta que el CUIT ya tiene otro dueño cuando el gateway da 403", async () => {
    post.mockRejectedValueOnce({
      response: { status: 403, data: { message: "no pertenece" } },
    });
    responder({});
    renderCon(() => <RegistroPage onIrALogin={() => {}} onVolver={() => {}} />);
    fireEvent.change(screen.getByLabelText("Mail"), {
      target: { value: "otra@ejemplo.com" },
    });
    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Ana" },
    });
    fireEvent.change(screen.getByLabelText("Apellido"), {
      target: { value: "Pérez" },
    });
    fireEvent.change(screen.getByLabelText("CUIT o CUIL"), {
      target: { value: CUIT_VALIDO },
    });
    fireEvent.click(screen.getByRole("button", { name: "Crear mi cuenta" }));
    expect(
      await screen.findByText(/Ese CUIT ya está registrado por otra persona/)
    ).toBeTruthy();
  });
});

describe("alta de persona física", () => {
  it("elige titular, carga ocupación y envía a revisión sin salir del MFE", async () => {
    responder({
      "steps:alta_cvu:0": CAMPOS_STEP_0,
      "steps:alta_cvu_pf:1": CAMPOS_STEP_1_PF,
      "steps:alta_cvu_pf:3": CAMPOS_STEP_FINAL,
      draft: draft([], {}),
      sujetos: [{ sujetoId: REF_EXTERNA, estado: "en_progreso" }],
    });
    post.mockResolvedValue({
      data: { data: { completed_steps: ["step_0"] } },
    });
    const store = renderCon(AltaContainer, {
      ...sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }]),
    });

    const titular = await screen.findByLabelText("¿Quién es el titular?");
    fireEvent.change(titular, { target: { value: "PF" } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() =>
      expect(store.getState().alta.condicionLegal).toBe("PF")
    );
    expect(post.mock.calls[0][1]).toEqual({
      tipo_flujo: "ALTA_CVU",
      step: "step_0",
      value: { condicion_legal: "PF" },
    });

    const avance = { completados: ["step_0"] };
    get.mockImplementation((url, config) => {
      if (url.includes("/steps")) {
        const clave = `${config.params.flujo}:${config.params.step}`;
        const mapa = {
          "alta_cvu_pf:1": CAMPOS_STEP_1_PF,
          "alta_cvu_pf:3": CAMPOS_STEP_FINAL,
          "alta_cvu:0": CAMPOS_STEP_0,
        };
        return Promise.resolve({ data: { data: mapa[clave] ?? {} } });
      }
      if (url.includes("/drafts")) {
        return Promise.resolve(
          draft(avance.completados, { step_0: { condicion_legal: "PF" } })
        );
      }
      return Promise.resolve({ data: [] });
    });

    const ocupacion = await screen.findByLabelText("Ocupación");
    fireEvent.change(ocupacion, { target: { value: "Comerciante" } });
    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    avance.completados = ["step_0", "step_1"];
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() =>
      expect(put.mock.calls[0][1]).toEqual({
        flujo: "ALTA_CVU_PF",
        step: "step_1",
        data: {
          ocupacion: "Comerciante",
          sujeto_obligado: false,
          persona_expuesta_politicamente: false,
        },
      })
    );

    const terminos = await screen.findByLabelText(
      "Acepto los términos y condiciones"
    );
    expect(
      screen.getByRole("button", { name: "Enviar mi alta" }).disabled
    ).toBe(true);
    fireEvent.click(terminos);
    put.mockResolvedValueOnce({
      data: {
        data: { completed_steps: ["step_0", "step_1", "step_final"] },
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Enviar mi alta" }));

    await waitFor(() =>
      expect(put.mock.calls[1][1]).toEqual({
        flujo: "ALTA_CVU_PF",
        step: "step_final",
        data: { terminos_condiciones_aceptado: true },
      })
    );
  });

  it("no le pide documentación a una persona física", async () => {
    responder({
      "steps:alta_cvu_pf:1": CAMPOS_STEP_1_PF,
      draft: draft(["step_0"], { step_0: { condicion_legal: "PF" } }),
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: "1", estado: "en_progreso" }])
    );
    await screen.findByLabelText("Ocupación");
    expect(screen.getByText("Paso 2 de 3")).toBeTruthy();
    expect(screen.queryByText("Documentación obligatoria")).toBeNull();
  });
});

describe("alta de persona jurídica", () => {
  it("pide el tipo societario en el step_1", async () => {
    responder({
      "steps:alta_cvu_pj:1": CAMPOS_STEP_1_PJ,
      draft: draft(["step_0"], { step_0: { condicion_legal: "PJ" } }),
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: "1", estado: "en_progreso" }])
    );
    const tipo = await screen.findByLabelText("Tipo societario");
    expect(screen.getByText("Paso 2 de 4")).toBeTruthy();
    fireEvent.change(tipo, { target: { value: "SOCH" } });
    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    await waitFor(() =>
      expect(put.mock.calls[0][1]).toEqual({
        flujo: "ALTA_CVU_PJ",
        step: "step_1",
        data: { tipo_societario: "SOCH" },
      })
    );
  });

  it("pide la documentación del tipo societario elegido y la sube", async () => {
    responder({
      "steps:alta_cvu_pj:2": CAMPOS_STEP_2_SOCH,
      draft: draft(["step_0", "step_1"], {
        step_0: { condicion_legal: "PJ" },
        step_1: { tipo_societario: "SOCH" },
      }),
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: "1", estado: "en_progreso" }])
    );

    expect(await screen.findByText("Documentación obligatoria")).toBeTruthy();
    expect(screen.getByText("Paso 3 de 4")).toBeTruthy();
    expect(
      get.mock.calls.some(([, c]) => c?.params?.tipo_societario === "SOCH")
    ).toBe(true);
    expect(screen.getByText("Solo si corresponde")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(
      await screen.findByText(
        "Te falta cargar alguno de los documentos obligatorios."
      )
    ).toBeTruthy();
    expect(put).not.toHaveBeenCalled();

    ["Contrato Social Privado", "Estados Contables", "DNI de Socios"].forEach(
      (label, i) => {
        fireEvent.change(screen.getByLabelText(label), {
          target: { files: [new File(["x"], `doc-${i}.pdf`)] },
        });
      }
    );
    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1", "step_2"] } },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() => expect(put).toHaveBeenCalled());
    const cuerpo = put.mock.calls[0][1];
    expect(cuerpo.get("flujo")).toBe("ALTA_CVU_PJ");
    expect(cuerpo.get("step")).toBe("step_2");
    expect(cuerpo.get("contrato_social_privado")).toBeTruthy();
    expect(cuerpo.get("dni_socios")).toBeTruthy();
    expect(cuerpo.get("documentacion_pep")).toBeNull();
  });
});

describe("cuando el back no responde", () => {
  it("un step-config que falla no deja la pantalla cargando para siempre", async () => {
    get.mockImplementation((url) => {
      if (url.includes("/steps")) {
        return Promise.reject({
          response: { status: 500, data: {} },
        });
      }
      if (url.includes("/drafts")) return Promise.resolve(draft([], {}));
      return Promise.resolve({ data: [] });
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    expect(
      await screen.findByText(
        "No pudimos cargar este paso del alta. Probá de nuevo."
      )
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeTruthy();
  });
});

describe("estado del alta", () => {
  it("cuenta en qué estado está y ofrece validar la identidad", async () => {
    responder({});
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_revision" }])
    );
    expect(
      await screen.findByText(
        "Estamos revisando tu alta. Te avisamos cuando esté aprobada."
      )
    ).toBeTruthy();
    expect(
      await screen.findByRole("button", { name: "Validar mi identidad" })
    ).toBeTruthy();
  });

  it("un alta rechazada no vuelve a abrir el formulario", async () => {
    responder({});
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "rechazado" }])
    );
    expect(await screen.findByText(/Tu alta fue rechazada/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Continuar" })).toBeNull();
  });
});
