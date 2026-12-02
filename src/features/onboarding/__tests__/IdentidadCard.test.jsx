import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { ThemeProvider } from "styled-components";
import { lightTheme } from "../../../assets/themes";

const get = vi.fn();
const post = vi.fn();
vi.mock("src/lib/axiosInstance", () => ({
  default: { get: (...a) => get(...a), post: (...a) => post(...a) },
}));
const irA = vi.fn();
vi.mock("src/lib/navegar", () => ({ irA: (...a) => irA(...a) }));

const { default: identidadReducer } = await import("../store/identidadSlice");
const { default: IdentidadCard } = await import("../components/IdentidadCard");

const renderCard = () => {
  const store = configureStore({ reducer: { identidad: identidadReducer } });
  render(
    <Provider store={store}>
      <ThemeProvider theme={lightTheme}>
        <IdentidadCard />
      </ThemeProvider>
    </Provider>
  );
  return store;
};

const URL_DE_4I = "https://onboarding.4i4id.com/transaction/01J";

const estado = (validada, enCurso = false) => ({
  data: {
    validada,
    validada_en: validada ? "2026-12-01T10:00:00.000Z" : null,
    validacion_en_curso: enCurso,
  },
});

beforeEach(() => {
  get.mockReset();
  post.mockReset();
  irA.mockReset();
});

describe("IdentidadCard", () => {
  it("lee el estado propio de /v1/identidad/me", async () => {
    get.mockResolvedValueOnce(estado(true));
    renderCard();
    expect(await screen.findByText("Tu identidad está validada")).toBeTruthy();
    expect(get).toHaveBeenCalledWith("/v1/identidad/me");
  });

  it("arranca la validación y navega de verdad a la url de 4i", async () => {
    get.mockResolvedValueOnce(estado(false));
    post.mockResolvedValueOnce({
      data: { validacion_id: 7, url_4i: URL_DE_4I },
    });
    renderCard();
    fireEvent.click(
      await screen.findByRole("button", { name: "Validar mi identidad" })
    );
    await waitFor(() => expect(irA).toHaveBeenCalledWith(URL_DE_4I));
    expect(post).toHaveBeenCalledWith("/v1/identidad/validar", {});
  });

  it("una url que no es de 4i no se sigue", async () => {
    get.mockResolvedValueOnce(estado(false));
    post.mockResolvedValueOnce({
      data: { validacion_id: 7, url_4i: "https://4i4id.com.evil.test/x" },
    });
    renderCard();
    fireEvent.click(
      await screen.findByRole("button", { name: "Validar mi identidad" })
    );
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith("/v1/identidad/validar", {})
    );
    expect(irA).not.toHaveBeenCalled();
  });

  it("avisa cuando hay una validación empezada y deja reintentarla", async () => {
    get.mockResolvedValueOnce(estado(false, true));
    renderCard();
    expect(
      await screen.findByText(/Tenés una validación empezada/)
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Volver a validar mi identidad" })
    ).toBeTruthy();
  });

  it("un 409 significa que ya estaba validada, no un error", async () => {
    get.mockResolvedValueOnce(estado(false));
    post.mockRejectedValueOnce({
      response: { status: 409, data: { message: "ya validada" } },
    });
    const store = renderCard();
    fireEvent.click(
      await screen.findByRole("button", { name: "Validar mi identidad" })
    );
    await waitFor(() => expect(store.getState().identidad.validada).toBe(true));
    expect(await screen.findByText("Tu identidad está validada")).toBeTruthy();
    expect(irA).not.toHaveBeenCalled();
  });

  it("al volver de 4i el estado se repregunta sin cerrar sesión", async () => {
    get.mockResolvedValueOnce(estado(false));
    renderCard();
    const boton = await screen.findByRole("button", {
      name: "Ya la validé, actualizar",
    });
    get.mockResolvedValueOnce(estado(true));
    fireEvent.click(boton);
    expect(await screen.findByText("Tu identidad está validada")).toBeTruthy();
  });
});
