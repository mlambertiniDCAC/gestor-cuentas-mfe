import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";

vi.mock("../lib/axiosInstance", () => ({
  default: {
    get: async () => ({ data: { code: 200, data: [] } }),
    post: async () => ({ data: {} }),
    patch: async () => ({ data: {} }),
  },
}));

const { rootReducer } = await import("../store/store");
const { default: App } = await import("../App");

const renderWith = (preloadedState) => {
  const store = configureStore({ reducer: rootReducer, preloadedState });
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    </Provider>
  );
};

const sesion = (sujetos) => ({
  auth: {
    token: "t",
    sujetoId: sujetos[0]?.sujetoId ?? null,
    status: "idle",
    error: null,
    needsOnboarding: false,
    sesionEnOnboarding: false,
  },
  onboarding: { sujetos, status: "succeeded", error: null },
});

describe("App mount", () => {
  it("muestra la landing sin sesión, no el login", () => {
    renderWith(undefined);
    expect(screen.getByText("Tu plata, en tu cuenta")).toBeTruthy();
    expect(screen.queryByPlaceholderText("Tu contraseña")).toBeNull();
  });

  it("desde la landing se entra al login", () => {
    renderWith(undefined);
    fireEvent.click(screen.getByRole("button", { name: "Ya tengo cuenta" }));
    expect(screen.getByPlaceholderText("Tu contraseña")).toBeTruthy();
  });

  it("desde la landing se entra al registro, que no pide el CUIT", () => {
    renderWith(undefined);
    fireEvent.click(screen.getAllByRole("button", { name: "Registrarme" })[0]);
    expect(screen.getByPlaceholderText("tu@mail.com")).toBeTruthy();
    expect(screen.queryByPlaceholderText("20-12345678-9")).toBeNull();
  });

  it("muestra el aviso de alta cuando ningún sujeto está aceptado", () => {
    renderWith(sesion([{ sujetoId: "1", estado: "en_revision" }]));
    expect(
      screen.getByText("Tu cuenta todavía está en proceso de alta")
    ).toBeTruthy();
  });

  it("sin sujeto no le pide el CUIT: el alta la abre el back en el registro", async () => {
    renderWith(sesion([]));
    expect(
      await screen.findByText("Tu alta todavía no está abierta")
    ).toBeTruthy();
    expect(screen.queryByText("CUIT o CUIL del titular")).toBeNull();
  });

  it("muestra el header cuando un sujeto está aceptado", () => {
    renderWith(sesion([{ sujetoId: "1", estado: "aceptado" }]));
    expect(screen.getByRole("link", { name: "Pagos" })).toBeTruthy();
  });

  it("pide volver a entrar cuando el alta fue aceptada y la sesión no se promovió", () => {
    const estado = sesion([{ sujetoId: "1", estado: "aceptado" }]);
    renderWith({
      ...estado,
      auth: { ...estado.auth, sesionEnOnboarding: true },
    });
    expect(screen.getByText("Tu cuenta fue aprobada")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Pagos" })).toBeNull();
  });

  it("no decide la pantalla con un scope que el gateway ya no manda", () => {
    renderWith({
      auth: {
        token: "t",
        sujetoId: null,
        status: "idle",
        error: null,
        needsOnboarding: false,
        sesionEnOnboarding: false,
        scope: "usuario",
      },
      onboarding: {
        sujetos: [{ sujetoId: "1", estado: "en_revision" }],
        status: "succeeded",
        error: null,
      },
    });
    expect(
      screen.getByText("Tu cuenta todavía está en proceso de alta")
    ).toBeTruthy();
  });
});
