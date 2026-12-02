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
    expect(
      screen.getByText("El dinero de tus créditos, en una cuenta tuya")
    ).toBeTruthy();
    expect(screen.queryByLabelText("Contraseña")).toBeNull();
  });

  it("desde la landing se entra al login", () => {
    renderWith(undefined);
    fireEvent.click(screen.getByRole("button", { name: "Ya tengo cuenta" }));
    expect(screen.getByLabelText("Contraseña")).toBeTruthy();
  });

  it("desde la landing se entra al registro", () => {
    renderWith(undefined);
    fireEvent.click(
      screen.getAllByRole("button", { name: "Crear mi cuenta" })[0]
    );
    expect(screen.getByLabelText("CUIT o CUIL")).toBeTruthy();
  });

  it("muestra el aviso de alta cuando ningún sujeto está aceptado", () => {
    renderWith(sesion([{ sujetoId: "1", estado: "en_revision" }]));
    expect(
      screen.getByText("Tu cuenta todavía está en proceso de alta")
    ).toBeTruthy();
  });

  it("arranca el alta pidiendo el CUIT cuando la persona no tiene sujeto", async () => {
    renderWith(sesion([]));
    expect(
      await screen.findByLabelText("CUIT o CUIL del titular")
    ).toBeTruthy();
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
