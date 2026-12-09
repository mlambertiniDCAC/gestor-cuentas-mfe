import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from "@testing-library/react";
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

const irA = vi.fn();
const queryActual = vi.fn(() => "");
vi.mock("src/lib/navegar", () => ({
  irA: (...a) => irA(...a),
  queryActual: (...a) => queryActual(...a),
  limpiarDeLaQuery: () => {},
}));

const { rootReducer } = await import("../../../store/store");
const { default: RegistroPage } = await import("../pages/RegistroPage");
const { default: AltaContainer } = await import("../pages/AltaContainer");
const { AVISO_DE_TERMINOS, TEXTO_DE_TERMINOS } =
  await import("../lib/terminos");

const REF_EXTERNA = "20445609103";
const REF_DEL_BACK = "autogestion-6f1c2e8a-2c6f-4a1e-9d84-0b7a2a1f5c33";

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
  estado_civil: {
    input_type: "select",
    options: [
      { value: "Soltero", label: "Soltero/a" },
      { value: "Casado", label: "Casado/a" },
    ],
  },
  ocupacion: {
    input_type: "select",
    options: [
      { value: "Comerciante", label: "Comerciante" },
      { value: "Otro", label: "Otro" },
    ],
  },
  ocupacion_otro: { input_type: "text", max_length: 100 },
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
      if (!config?.params?.form_type)
        return Promise.reject({
          response: { status: 400, data: { message: "form_type is required" } },
        });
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
          ...(mapa.identidad ?? {}),
        },
      });
    }
    return Promise.resolve({ data: {} });
  });
};

const elegirEnElSelectDelCampo = async (campo, opcion) => {
  fireEvent.click(document.getElementById(campo));
  fireEvent.click(await screen.findByText(opcion));
};

const elegirOcupacion = (opcion = "Comerciante") =>
  elegirEnElSelectDelCampo("ocupacion", opcion);

const elegirEstadoCivil = (opcion = "Casado/a") =>
  elegirEnElSelectDelCampo("estado_civil", opcion);

const contenedorDeLaPreguntaConSuSiYSuNo = (pregunta) => {
  const tieneElSi = (nodo) =>
    Array.from(nodo.querySelectorAll("button")).some(
      (boton) => boton.textContent === "Sí"
    );
  let nodo = screen.getByText(pregunta);
  while (nodo && !tieneElSi(nodo)) nodo = nodo.parentElement;
  return nodo;
};

const contestar = (pregunta, respuesta) =>
  fireEvent.click(
    within(contenedorDeLaPreguntaConSuSiYSuNo(pregunta)).getByText(respuesta)
  );

const campoDeOcupacionLibre = () =>
  document.querySelector('input[name="ocupacion_otro"]');

const PREGUNTA_SUJETO_OBLIGADO = "¿Sos sujeto obligado ante la UIF?";
const PREGUNTA_PEP = "¿Sos una persona expuesta políticamente?";

const completarElPaso1 = async () => {
  await elegirEstadoCivil();
  await elegirOcupacion();
};

const URL_DE_4I = "https://onboarding.4i4id.com/transaction/01J";

beforeEach(() => {
  get.mockReset();
  post.mockReset();
  put.mockReset();
  irA.mockReset();
  queryActual.mockReset();
  queryActual.mockReturnValue("");
});

describe("registro dentro del MFE", () => {
  const completarRegistro = () => {
    fireEvent.change(screen.getByPlaceholderText("tu@mail.com"), {
      target: { value: "nueva@ejemplo.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Ana"), {
      target: { value: "Ana" },
    });
    fireEvent.change(screen.getByPlaceholderText("Pérez"), {
      target: { value: "Pérez" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Crear mi cuenta" }));
  };

  it("se registra con mail, nombre y apellido: la ref del sujeto la pone el back", async () => {
    post.mockResolvedValueOnce({
      data: { token: "tok-registro", sujetoId: REF_DEL_BACK },
    });
    responder({});
    const abrir = vi.spyOn(window, "open").mockReturnValue(null);
    const store = renderCon(() => (
      <RegistroPage onIrALogin={() => {}} onVolver={() => {}} />
    ));

    completarRegistro();

    await waitFor(() =>
      expect(store.getState().auth.token).toBe("tok-registro")
    );
    expect(post).toHaveBeenCalledWith("/v1/registro", {
      mail: "nueva@ejemplo.com",
      nombre: "Ana",
      apellido: "Pérez",
    });
    expect(store.getState().auth.sujetoId).toBe(REF_DEL_BACK);
    expect(abrir).not.toHaveBeenCalled();
    abrir.mockRestore();
  });

  it("no le pide el CUIT a nadie", () => {
    responder({});
    renderCon(() => <RegistroPage onIrALogin={() => {}} onVolver={() => {}} />);

    expect(screen.queryByPlaceholderText("20-12345678-9")).toBeNull();
    expect(screen.queryByText("CUIT o CUIL")).toBeNull();
  });

  it("no manda el registro con un mail inválido", async () => {
    responder({});
    renderCon(() => <RegistroPage onIrALogin={() => {}} onVolver={() => {}} />);
    fireEvent.change(screen.getByPlaceholderText("tu@mail.com"), {
      target: { value: "no-es-un-mail" },
    });
    fireEvent.change(screen.getByPlaceholderText("Ana"), {
      target: { value: "Ana" },
    });
    fireEvent.change(screen.getByPlaceholderText("Pérez"), {
      target: { value: "Pérez" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Crear mi cuenta" }));

    expect(await screen.findByText("Mail inválido")).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });

  it("un 403 del gateway cuenta que ese mail no entra por esta vía", async () => {
    post.mockRejectedValueOnce({
      response: {
        status: 403,
        data: { message: "este mail no puede registrarse por esta vía" },
      },
    });
    responder({});
    renderCon(() => <RegistroPage onIrALogin={() => {}} onVolver={() => {}} />);

    completarRegistro();

    expect(
      await screen.findByText(/Ese mail no puede registrarse por esta vía/)
    ).toBeTruthy();
  });
});

describe("alta de persona física", () => {
  it("muestra el paso 0 con el campo de condición legal", async () => {
    responder({
      "steps:alta_cvu:0": CAMPOS_STEP_0,
      draft: draft([], {}),
      sujetos: [{ sujetoId: REF_EXTERNA, estado: "en_progreso" }],
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    expect(await screen.findByText("El titular es:")).toBeTruthy();
    expect(screen.getByText("Persona Humana")).toBeTruthy();
  });

  it("el paso 0 tambi\u00e9n muestra los cuatro pasos arriba", async () => {
    responder({
      "steps:alta_cvu:0": CAMPOS_STEP_0,
      draft: draft([], {}),
      sujetos: [{ sujetoId: REF_EXTERNA, estado: "en_progreso" }],
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    await screen.findByText("El titular es:");

    expect(screen.getByText("Condici\u00f3n legal")).toBeTruthy();
    expect(screen.getByText("Informaci\u00f3n personal")).toBeTruthy();
    expect(screen.getByText("Validaci\u00f3n de identidad")).toBeTruthy();
    expect(screen.getByText("T\u00e9rminos y condiciones")).toBeTruthy();
  });

  it("desde el paso 0 anticipa el paso 1 de las dos condiciones legales", async () => {
    responder({
      "steps:alta_cvu:0": CAMPOS_STEP_0,
      draft: draft([], {}),
      sujetos: [{ sujetoId: REF_EXTERNA, estado: "en_progreso" }],
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    await screen.findByText("El titular es:");

    for (const flujo of ["alta_cvu_pf", "alta_cvu_pj"]) {
      await waitFor(() =>
        expect(get).toHaveBeenCalledWith(
          expect.stringContaining("/steps"),
          expect.objectContaining({
            params: expect.objectContaining({ flujo, step: 1 }),
          })
        )
      );
    }
  });

  it("mientras se mira un paso ya se pide la config del siguiente", async () => {
    responder({
      "steps:alta_cvu_pf:1": CAMPOS_STEP_1_PF,
      draft: draft(["step_0"], { step_0: { condicion_legal: "PF" } }),
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    await screen.findByText("Elegí tu ocupación");

    await waitFor(() =>
      expect(get).toHaveBeenCalledWith(
        expect.stringContaining("/steps"),
        expect.objectContaining({
          params: expect.objectContaining({ flujo: "alta_cvu_pf", step: 2 }),
        })
      )
    );
  });

  it("en el paso 1 pide estado civil, ocupación y las dos declaraciones", async () => {
    responder({
      "steps:alta_cvu_pf:1": CAMPOS_STEP_1_PF,
      draft: draft(["step_0"], { step_0: { condicion_legal: "PF" } }),
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    expect(await screen.findByText("Elegí tu ocupación")).toBeTruthy();
    expect(screen.getByText("Estado civil")).toBeTruthy();
    expect(screen.getByText(PREGUNTA_SUJETO_OBLIGADO)).toBeTruthy();
    expect(screen.getByText(PREGUNTA_PEP)).toBeTruthy();
    expect(screen.queryByText("Ninguna de las dos anteriores")).toBeNull();
    expect(screen.queryByText("Especificá tu ocupación")).toBeNull();
  });

  it("el último paso pide los términos y ofrece enviar el alta", async () => {
    responder({
      "steps:alta_cvu_pf:3": CAMPOS_STEP_FINAL,
      identidad: { validada: true },
      draft: draft(["step_0", "step_1"], {
        step_0: { condicion_legal: "PF" },
      }),
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    expect(
      await screen.findByText(
        "Acepto los términos y condiciones de deCampoCréditos"
      )
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Enviar mi alta" })).toBeTruthy();
  });

  it("el último paso muestra el texto de los términos, no solo el checkbox", async () => {
    responder({
      "steps:alta_cvu_pf:3": CAMPOS_STEP_FINAL,
      identidad: { validada: true },
      draft: draft(["step_0", "step_1"], {
        step_0: { condicion_legal: "PF" },
      }),
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    expect(
      await screen.findByRole("region", { name: "Términos y condiciones" })
    ).toBeTruthy();
    expect(screen.getByText(AVISO_DE_TERMINOS)).toBeTruthy();
    expect(screen.getByText(TEXTO_DE_TERMINOS[0])).toBeTruthy();
  });

  it("desde el alta se puede salir y volver a la landing", async () => {
    post.mockResolvedValue({ data: {} });
    responder({
      "steps:alta_cvu_pf:1": CAMPOS_STEP_1_PF,
      draft: draft(["step_0"], { step_0: { condicion_legal: "PF" } }),
    });
    const store = renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    await screen.findByText("Elegí tu ocupación");

    fireEvent.click(screen.getByRole("button", { name: "Salir del alta" }));

    await waitFor(() => expect(store.getState().auth.token).toBeNull());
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
    await screen.findByText("Elegí tu ocupación");
    expect(screen.getAllByText("Información personal").length).toBeGreaterThan(
      0
    );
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
    expect(await screen.findByText("La sociedad es:")).toBeTruthy();
    expect(screen.getByText("Sociedad de Hecho (SH)")).toBeTruthy();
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
        fireEvent.change(screen.getByLabelText(`${label} *`), {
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

  it("el alta enviada ofrece volver al inicio y nada de la sesión", async () => {
    responder({});
    post.mockResolvedValue({ data: {} });
    const store = renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_revision" }])
    );

    expect(await screen.findByText("Recibimos tu alta")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Cerrar sesión" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Actualizar estado" })
    ).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Volver al inicio" }));
    await waitFor(() => expect(store.getState().auth.token).toBeNull());
  });

  it("un alta rechazada no vuelve a abrir el formulario", async () => {
    responder({});
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "rechazado" }])
    );
    expect(
      await screen.findByText(/Escribinos para saber cómo seguir/)
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Continuar" })).toBeNull();
  });
});

describe("volver atrás en el alta", () => {
  it("desde el paso 1 se vuelve al paso 0 con lo elegido puesto", async () => {
    responder({
      "steps:alta_cvu_pf:0": CAMPOS_STEP_0,
      "steps:alta_cvu_pf:1": CAMPOS_STEP_1_PF,
      draft: draft(["step_0"], { step_0: { condicion_legal: "PF" } }),
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    await screen.findByText("Elegí tu ocupación");

    fireEvent.click(screen.getByRole("button", { name: "Volver" }));

    expect(await screen.findByText("El titular es:")).toBeTruthy();
    expect(screen.getByText("Persona Humana")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Continuar" }).disabled).toBe(
      false
    );
  });

  it("el primer paso no ofrece volver", async () => {
    responder({
      "steps:alta_cvu:0": CAMPOS_STEP_0,
      draft: draft([], {}),
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    await screen.findByText("El titular es:");
    expect(screen.queryByRole("button", { name: "Volver" })).toBeNull();
  });

  it("volver al paso 0 y elegir la otra condición rehace el alta", async () => {
    responder({
      "steps:alta_cvu_pf:0": CAMPOS_STEP_0,
      "steps:alta_cvu_pf:1": CAMPOS_STEP_1_PF,
      "steps:alta_cvu_pj:1": CAMPOS_STEP_1_PJ,
      draft: draft(["step_0"], { step_0: { condicion_legal: "PF" } }),
      sujetos: [{ sujetoId: REF_EXTERNA, estado: "en_progreso" }],
    });
    const store = renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    await screen.findByText("Elegí tu ocupación");

    fireEvent.click(screen.getByRole("button", { name: "Volver" }));
    await screen.findByText("El titular es:");
    fireEvent.click(screen.getByText("Persona Jurídica"));

    post.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0"] } },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() =>
      expect(store.getState().alta.condicionLegal).toBe("PJ")
    );
    expect(post.mock.calls[0][1]).toEqual({
      tipo_flujo: "ALTA_CVU",
      step: "step_0",
      value: { condicion_legal: "PJ" },
    });
    expect(await screen.findByText("La sociedad es:")).toBeTruthy();
  });
});

describe("las regulaciones del paso 1 de una física", () => {
  const enElPaso1 = () => {
    responder({
      "steps:alta_cvu_pf:1": CAMPOS_STEP_1_PF,
      draft: draft(["step_0"], { step_0: { condicion_legal: "PF" } }),
    });
    return renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
  };

  it("cada declaración se contesta con Sí o No, una por una", async () => {
    enElPaso1();
    await screen.findByText("Elegí tu ocupación");

    expect(screen.getAllByText("Sí")).toHaveLength(2);
    expect(screen.getAllByText("No")).toHaveLength(2);
  });

  it("las dos arrancan en No y el paso se envía sin tocarlas", async () => {
    enElPaso1();
    await screen.findByText("Elegí tu ocupación");

    await completarElPaso1();

    expect(
      screen.getByRole("button", { name: "Continuar" }).hasAttribute("disabled")
    ).toBe(false);

    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put.mock.calls[0][1].data).toMatchObject({
      sujeto_obligado: false,
      persona_expuesta_politicamente: false,
    });
  });

  it("decir que sí pide confirmar antes de darlo por cierto", async () => {
    enElPaso1();
    await screen.findByText("Elegí tu ocupación");

    contestar(PREGUNTA_SUJETO_OBLIGADO, "Sí");

    expect(
      await screen.findByText(
        "¿Sos una persona que debe informar operaciones sospechosas de lavado de activos o financiamiento del terrorismo?"
      )
    ).toBeTruthy();
  });

  it("decir que no no pide confirmación y manda el booleano en false", async () => {
    enElPaso1();
    await screen.findByText("Elegí tu ocupación");

    await elegirEstadoCivil();
    await elegirOcupacion();
    contestar(PREGUNTA_SUJETO_OBLIGADO, "No");
    expect(screen.queryByRole("button", { name: "Sí, soy" })).toBeNull();
    contestar(PREGUNTA_PEP, "No");

    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put.mock.calls[0][1].data).toMatchObject({
      sujeto_obligado: false,
      persona_expuesta_politicamente: false,
    });
  });

  it("confirmar el sí lo manda como el booleano del back", async () => {
    enElPaso1();
    await screen.findByText("Elegí tu ocupación");

    await elegirEstadoCivil();
    await elegirOcupacion();
    contestar(PREGUNTA_SUJETO_OBLIGADO, "No");
    contestar(PREGUNTA_PEP, "Sí");
    fireEvent.click(await screen.findByRole("button", { name: "Sí, soy" }));

    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put.mock.calls[0][1].data).toMatchObject({
      sujeto_obligado: false,
      persona_expuesta_politicamente: true,
    });
  });

  it("cerrar el modal sin confirmar deja la declaración como estaba, en No", async () => {
    enElPaso1();
    await screen.findByText("Elegí tu ocupación");

    await completarElPaso1();
    contestar(PREGUNTA_PEP, "Sí");
    fireEvent.click(await screen.findByRole("button", { name: "No, no soy" }));

    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put.mock.calls[0][1].data).toMatchObject({
      persona_expuesta_politicamente: false,
    });
  });

  it("lo que el draft ya tiene guardado pisa el No del default", async () => {
    responder({
      "steps:alta_cvu_pf:1": CAMPOS_STEP_1_PF,
      draft: draft(["step_0"], {
        step_0: { condicion_legal: "PF" },
        step_1: {
          estado_civil: "Casado",
          ocupacion: "Comerciante",
          sujeto_obligado: true,
          persona_expuesta_politicamente: false,
        },
      }),
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    await screen.findByText("Elegí tu ocupación");

    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put.mock.calls[0][1].data).toMatchObject({
      sujeto_obligado: true,
      persona_expuesta_politicamente: false,
    });
  });
});

describe("el estado civil y la ocupación libre del paso 1", () => {
  const enElPaso1 = () => {
    responder({
      "steps:alta_cvu_pf:1": CAMPOS_STEP_1_PF,
      draft: draft(["step_0"], { step_0: { condicion_legal: "PF" } }),
    });
    return renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
  };

  it("sin estado civil el paso no se puede enviar", async () => {
    enElPaso1();
    await screen.findByText("Elegí tu ocupación");

    await elegirOcupacion();

    expect(
      screen.getByRole("button", { name: "Continuar" }).hasAttribute("disabled")
    ).toBe(true);

    await elegirEstadoCivil();

    expect(
      screen.getByRole("button", { name: "Continuar" }).hasAttribute("disabled")
    ).toBe(false);
  });

  it("elegir Otro abre el texto libre, y vacío no deja continuar", async () => {
    enElPaso1();
    await screen.findByText("Elegí tu ocupación");

    await elegirEstadoCivil();
    await elegirOcupacion("Otro");

    expect(await screen.findByText("Especificá tu ocupación")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Continuar" }).hasAttribute("disabled")
    ).toBe(true);
  });

  it("elegir otra ocupación cierra el texto libre y no lo manda", async () => {
    enElPaso1();
    await screen.findByText("Elegí tu ocupación");

    await elegirEstadoCivil();
    await elegirOcupacion("Otro");
    fireEvent.change(campoDeOcupacionLibre(), {
      target: { value: "Domador de caballos" },
    });
    await elegirOcupacion("Comerciante");

    expect(screen.queryByText("Especificá tu ocupación")).toBeNull();

    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put.mock.calls[0][1].data).toMatchObject({
      ocupacion: "Comerciante",
      ocupacion_otro: "",
    });
  });

  it("el texto libre corta en el límite que manda el back", async () => {
    enElPaso1();
    await screen.findByText("Elegí tu ocupación");

    await elegirOcupacion("Otro");
    const campo = campoDeOcupacionLibre();
    fireEvent.change(campo, { target: { value: "x".repeat(100) } });
    expect(campo.value).toHaveLength(100);
    fireEvent.change(campo, { target: { value: "x".repeat(101) } });
    expect(campo.value).toHaveLength(100);
  });

  it("el paso manda el estado civil y la ocupación libre", async () => {
    enElPaso1();
    await screen.findByText("Elegí tu ocupación");

    await elegirEstadoCivil();
    await elegirOcupacion("Otro");
    fireEvent.change(campoDeOcupacionLibre(), {
      target: { value: "Domador de caballos" },
    });

    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put.mock.calls[0][1].data).toMatchObject({
      estado_civil: "Casado",
      ocupacion: "Otro",
      ocupacion_otro: "Domador de caballos",
    });
  });
});

describe("guardar un paso del alta", () => {
  it("después de la información personal el alta sigue y no vuelve a la condición legal", async () => {
    responder({
      "steps:alta_cvu_pf:1": CAMPOS_STEP_1_PF,
      draft: draft(["step_0"], { step_0: { condicion_legal: "PF" } }),
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    await screen.findByText("Elegí tu ocupación");
    await completarElPaso1();

    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1"] } },
    });
    responder({
      "steps:alta_cvu_pf:2": {},
      draft: draft(["step_0", "step_1"], {
        step_0: { condicion_legal: "PF" },
        step_1: { ocupacion: "" },
      }),
    });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    expect(
      await screen.findByRole("button", { name: "Validar identidad" })
    ).toBeTruthy();
    expect(screen.queryByText("Condición legal del titular")).toBeNull();
  });
});

describe("los campos que el back declara", () => {
  it("el paso no se manda con la ocupación sin elegir", async () => {
    responder({
      "steps:alta_cvu_pf:1": CAMPOS_STEP_1_PF,
      draft: draft(["step_0"], { step_0: { condicion_legal: "PF" } }),
    });
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );
    await screen.findByText("Elegí tu ocupación");
    await elegirEstadoCivil();

    const continuar = screen.getByRole("button", { name: "Continuar" });
    expect(continuar.hasAttribute("disabled")).toBe(true);

    await elegirOcupacion();

    expect(
      screen.getByRole("button", { name: "Continuar" }).hasAttribute("disabled")
    ).toBe(false);
  });
});

describe("omitir un documento de la sociedad", () => {
  it("se omite con un motivo y el paso se puede enviar igual", async () => {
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
    await screen.findByText("Documentación obligatoria");

    ["Contrato Social Privado", "Estados Contables"].forEach((label, i) => {
      fireEvent.change(screen.getByLabelText(`${label} *`), {
        target: { files: [new File(["x"], `doc-${i}.pdf`)] },
      });
    });

    const omitir = screen.getAllByText("Omitir documento");
    fireEvent.click(omitir[omitir.length - 1]);

    fireEvent.change(
      await screen.findByPlaceholderText("Ingresá el motivo acá..."),
      { target: { value: "los socios están sacando el DNI nuevo" } }
    );
    fireEvent.click(screen.getByRole("button", { name: "Omitir documento" }));

    put.mockResolvedValueOnce({
      data: { data: { completed_steps: ["step_0", "step_1", "step_2"] } },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() => expect(put).toHaveBeenCalled());
    const cuerpo = put.mock.calls[0][1];
    expect(JSON.parse(cuerpo.get("omitidos"))).toEqual({
      dni_socios: { motivo: "los socios están sacando el DNI nuevo" },
    });
    expect(cuerpo.get("dni_socios")).toBeNull();
    expect(cuerpo.get("contrato_social_privado")).toBeTruthy();
  });
});

describe("la validación de identidad de una física", () => {
  const draftConInfoPersonal = (extra = {}) => ({
    "steps:alta_cvu_pf:2": {},
    "steps:alta_cvu_pf:3": CAMPOS_STEP_FINAL,
    draft: draft(["step_0", "step_1"], { step_0: { condicion_legal: "PF" } }),
    ...extra,
  });

  const abrirAlta = () =>
    renderCon(
      AltaContainer,
      sesionCon([{ sujetoId: REF_EXTERNA, estado: "en_progreso" }])
    );

  it("después de la información personal pide validar la identidad", async () => {
    responder(draftConInfoPersonal());
    abrirAlta();
    expect(
      await screen.findByRole("button", { name: "Validar identidad" })
    ).toBeTruthy();
    expect(
      screen.getAllByText("Validación de identidad").length
    ).toBeGreaterThan(0);
  });

  it("arranca la validación en 4i solo cuando la persona la pide", async () => {
    responder(draftConInfoPersonal());
    post.mockResolvedValueOnce({
      data: { validacion_id: 7, url_4i: URL_DE_4I },
    });
    abrirAlta();
    const boton = await screen.findByRole("button", {
      name: "Validar identidad",
    });
    expect(post).not.toHaveBeenCalled();
    fireEvent.click(boton);
    await waitFor(() => expect(irA).toHaveBeenCalledWith(URL_DE_4I));
    expect(post).toHaveBeenCalledWith("/v1/identidad/validar", {});
  });

  it("con la identidad ya validada el alta sigue en los términos", async () => {
    responder(draftConInfoPersonal({ identidad: { validada: true } }));
    abrirAlta();
    expect(
      await screen.findByText(
        "Acepto los términos y condiciones de deCampoCréditos"
      )
    ).toBeTruthy();
  });

  it("al volver de 4i con un error lo cuenta y deja reintentar", async () => {
    queryActual.mockReturnValue("?resultado=error&grupo=PERMISO_CAMARA");
    responder(draftConInfoPersonal());
    abrirAlta();
    expect(await screen.findByText("Permisos de cámara")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Validar identidad" })
    ).toBeTruthy();
  });

  it("una validación que quedó en revisión no encierra a la persona", async () => {
    queryActual.mockReturnValue("?resultado=review_needed");
    responder(draftConInfoPersonal());
    abrirAlta();
    expect(await screen.findByText("Validación en revisión")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(
      await screen.findByText(
        "Acepto los términos y condiciones de deCampoCréditos"
      )
    ).toBeTruthy();
  });

  it("al volver de 4i con éxito cae en el paso de identidad, no en los términos", async () => {
    queryActual.mockReturnValue("?resultado=success");
    responder(draftConInfoPersonal({ identidad: { validada: true } }));
    abrirAlta();

    expect(
      await screen.findByText(
        "Tu identidad ya está validada. Continuá para aceptar los términos y condiciones."
      )
    ).toBeTruthy();
    expect(
      screen.queryByText("Acepto los términos y condiciones de deCampoCréditos")
    ).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(
      await screen.findByText(
        "Acepto los términos y condiciones de deCampoCréditos"
      )
    ).toBeTruthy();
  });

  it("el paso de identidad no manda nada al draft", async () => {
    responder(draftConInfoPersonal({ identidad: { validada: true } }));
    abrirAlta();
    await screen.findByText(
      "Acepto los términos y condiciones de deCampoCréditos"
    );
    expect(put).not.toHaveBeenCalled();
  });
});
