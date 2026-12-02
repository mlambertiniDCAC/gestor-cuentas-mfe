import { describe, it, expect, vi, beforeEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";

const post = vi.fn();
const get = vi.fn();
vi.mock("../../../lib/axiosInstance", () => ({
  default: { post: (...a) => post(...a), get: (...a) => get(...a) },
}));

const storage = {
  getToken: vi.fn(() => null),
  getSujetoId: vi.fn(() => null),
  setToken: vi.fn(),
  setSujetoId: vi.fn(),
  clear: vi.fn(),
};
vi.mock("../../../lib/authStorage", () => ({ authStorage: storage }));

const {
  default: authReducer,
  login,
  logout,
  markOnboarding,
} = await import("../authSlice");
const { fetchSujetos } =
  await import("../../onboarding/store/onboardingActions");

const makeStore = () => configureStore({ reducer: { auth: authReducer } });

describe("authSlice", () => {
  beforeEach(() => {
    post.mockReset();
    get.mockReset();
    Object.values(storage).forEach((fn) => fn.mockClear());
  });

  it("guarda solo el token: el login del gateway no devuelve nada más", async () => {
    post.mockResolvedValueOnce({ data: { token: "tok" } });
    const store = makeStore();
    await store.dispatch(login({ mail: "a@b.com", password: "x" }));
    expect(post).toHaveBeenCalledWith("/v1/auth/login", {
      mail: "a@b.com",
      password: "x",
    });
    expect(store.getState().auth).toMatchObject({
      token: "tok",
      sujetoId: null,
      status: "idle",
      error: null,
      sesionEnOnboarding: false,
    });
    expect(storage.setToken).toHaveBeenCalledWith("tok");
  });

  it("ignora scope y sujetos si el gateway los devolviera", async () => {
    post.mockResolvedValueOnce({
      data: {
        token: "tok",
        scope: "usuario",
        sujetos: [{ sujetoId: "38", estado: "aceptado" }],
      },
    });
    const store = makeStore();
    await store.dispatch(login({ mail: "a@b.com", password: "x" }));
    expect(store.getState().auth.sujetoId).toBeNull();
    expect(store.getState().auth).not.toHaveProperty("scope");
  });

  it("resuelve el sujetoId desde el listado de sujetos", async () => {
    get.mockResolvedValueOnce({
      data: [
        { sujetoId: "11", estado: "rechazado" },
        { sujetoId: "38", estado: "aceptado" },
      ],
    });
    const store = makeStore();
    await store.dispatch(fetchSujetos());
    expect(get).toHaveBeenCalledWith("/v1/onboarding/compliance");
    expect(store.getState().auth.sujetoId).toBe("38");
    expect(storage.setSujetoId).toHaveBeenCalledWith("38");
  });

  it("expone el mensaje de la API cuando el login falla", async () => {
    post.mockRejectedValueOnce({
      response: { status: 401, data: { message: "credenciales inválidas" } },
    });
    const store = makeStore();
    await store.dispatch(login({ mail: "a@b.com", password: "x" }));
    expect(store.getState().auth).toMatchObject({
      token: null,
      status: "failed",
      error: "credenciales inválidas",
    });
  });

  it("marca needsOnboarding cuando no hay cuenta PSP para el mail", async () => {
    post.mockRejectedValueOnce({
      response: {
        status: 401,
        data: { message: "no existe una cuenta PSP para ese mail" },
      },
    });
    const store = makeStore();
    await store.dispatch(login({ mail: "a@b.com", password: "x" }));
    expect(store.getState().auth.needsOnboarding).toBe(true);
  });

  it("limpia la sesión en logout aunque la API falle", async () => {
    post.mockResolvedValueOnce({ data: { token: "tok" } });
    post.mockRejectedValueOnce(new Error("down"));
    const store = makeStore();
    await store.dispatch(login({ mail: "a@b.com", password: "x" }));
    await store.dispatch(logout());
    expect(store.getState().auth.token).toBeNull();
    expect(storage.clear).toHaveBeenCalled();
  });

  it("marca la sesión como todavía en onboarding", () => {
    const store = makeStore();
    store.dispatch(markOnboarding());
    expect(store.getState().auth.sesionEnOnboarding).toBe(true);
  });
});
