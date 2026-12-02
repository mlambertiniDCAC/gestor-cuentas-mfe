import { describe, it, expect, vi, beforeEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";

const get = vi.fn();
vi.mock("src/lib/axiosInstance", () => ({
  default: { get: (...a) => get(...a) },
}));

const {
  default: onboardingReducer,
  selectPuedeOperar,
  selectSujetoActivo,
} = await import("../store/onboardingSlice");
const { fetchSujetos, adaptSujetos } =
  await import("../store/onboardingActions");

const makeStore = () =>
  configureStore({ reducer: { onboarding: onboardingReducer } });

describe("adaptSujetos", () => {
  it("normaliza el sujetoId a string y descarta las filas sin sujetoId", () => {
    expect(
      adaptSujetos([
        { sujetoId: 38, estado: "aceptado" },
        { sujetoId: null, estado: "en_progreso" },
        { estado: "en_progreso" },
      ])
    ).toEqual([{ sujetoId: "38", estado: "aceptado" }]);
  });

  it("tolera un cuerpo que no es array", () => {
    expect(adaptSujetos(null)).toEqual([]);
    expect(adaptSujetos({})).toEqual([]);
  });
});

describe("onboardingSlice", () => {
  beforeEach(() => get.mockReset());

  it("carga los sujetos del listado del gateway", async () => {
    get.mockResolvedValueOnce({
      data: [{ sujetoId: "38", estado: "aceptado" }],
    });
    const store = makeStore();
    await store.dispatch(fetchSujetos());
    expect(get).toHaveBeenCalledWith("/v1/onboarding/compliance");
    expect(store.getState().onboarding.status).toBe("succeeded");
    expect(selectPuedeOperar(store.getState())).toBe(true);
    expect(selectSujetoActivo(store.getState()).sujetoId).toBe("38");
  });

  it("una lista vacía no habilita operar", async () => {
    get.mockResolvedValueOnce({ data: [] });
    const store = makeStore();
    await store.dispatch(fetchSujetos());
    expect(selectPuedeOperar(store.getState())).toBe(false);
    expect(selectSujetoActivo(store.getState())).toBeNull();
  });

  it("un alta en revisión no habilita operar", async () => {
    get.mockResolvedValueOnce({
      data: [{ sujetoId: "38", estado: "en_revision" }],
    });
    const store = makeStore();
    await store.dispatch(fetchSujetos());
    expect(selectPuedeOperar(store.getState())).toBe(false);
  });

  it("guarda el mensaje de error cuando el listado falla", async () => {
    get.mockRejectedValueOnce({
      response: { status: 403, data: { message: "sin acceso" } },
    });
    const store = makeStore();
    await store.dispatch(fetchSujetos());
    expect(store.getState().onboarding).toMatchObject({
      status: "failed",
      error: "sin acceso",
    });
  });
});
