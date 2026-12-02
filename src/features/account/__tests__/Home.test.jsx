import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import { ThemeProvider } from "styled-components";
import { lightTheme } from "../../../assets/themes";

const get = vi.fn();
vi.mock("../../../lib/axiosInstance", () => ({
  default: { get: (...a) => get(...a), post: vi.fn(), patch: vi.fn() },
}));

const { rootReducer } = await import("../../../store/store");
const { default: Home } = await import("../pages/Home");

const rawAccount = (id, alias) => ({
  id,
  cuenta_id_externo: `ext-${id}`,
  cuit: "20445609103",
  cvu: `00000031000000000000${String(id).padStart(2, "0")}`,
  currency: "ARS",
  situacion_cuenta: "ACTIVA",
  alias_activo: {
    value: alias,
    freeze: false,
    habilitado_dia: null,
    habilitado_hora: null,
  },
  saldo: "1500",
});

const renderHome = () => {
  const store = configureStore({ reducer: rootReducer });
  render(
    <Provider store={store}>
      <MemoryRouter>
        <ThemeProvider theme={lightTheme}>
          <Home />
        </ThemeProvider>
      </MemoryRouter>
    </Provider>
  );
  return store;
};

describe("Home", () => {
  beforeEach(() => get.mockReset());

  it("shows the activation CTA without accounts", async () => {
    get.mockResolvedValueOnce({ data: { code: 200, data: [] } });
    renderHome();
    expect(await screen.findByText("Activar cuenta CVU")).toBeTruthy();
  });

  it("lleva al alta dentro del MFE desde el CTA de activación", async () => {
    const openSpy = vi.spyOn(window, "open").mockReturnValue(null);
    get.mockResolvedValueOnce({ data: { code: 200, data: [] } });
    const store = configureStore({ reducer: rootReducer });
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/"]}>
          <ThemeProvider theme={lightTheme}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/alta" element={<p>el alta del MFE</p>} />
            </Routes>
          </ThemeProvider>
        </MemoryRouter>
      </Provider>
    );
    fireEvent.click(await screen.findByText("Activar cuenta CVU"));
    expect(await screen.findByText("el alta del MFE")).toBeTruthy();
    expect(openSpy).not.toHaveBeenCalled();
    openSpy.mockRestore();
  });

  it("muestra el disponible grande y el saldo en cuenta al lado", async () => {
    get.mockResolvedValueOnce({
      data: { code: 200, data: [rawAccount(1, "mi.alias")] },
    });
    renderHome();
    // El importe se parte en entero y centavos, así que se busca por partes.
    expect(await screen.findAllByText("1.500")).toHaveLength(2);
    expect(screen.getAllByText("00")).toHaveLength(2);
    expect(screen.getByText("En cuenta")).toBeTruthy();
    expect(screen.getByText("Saldo disponible")).toBeTruthy();
  });

  it("el CVU y el alias ya no están en la tarjeta: viven en Ver datos", async () => {
    get.mockResolvedValueOnce({
      data: { code: 200, data: [rawAccount(1, "mi.alias")] },
    });
    renderHome();
    await screen.findAllByText("1.500");
    expect(screen.queryByText("0000003100000000000001")).toBeNull();
    expect(screen.queryByText("mi.alias")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Ver datos / Recibir" })
    ).toBeTruthy();
  });

  it("oculta los dos importes a la vez", async () => {
    get.mockResolvedValueOnce({
      data: { code: 200, data: [rawAccount(1, "mi.alias")] },
    });
    renderHome();
    await screen.findAllByText("1.500");
    fireEvent.click(screen.getByRole("button", { name: "Ocultar saldo" }));
    expect(screen.queryAllByText("1.500")).toHaveLength(0);
    expect(screen.getAllByText(/\*{8}/)).toHaveLength(2);
  });

  it("shows the selector with more than one account", async () => {
    get.mockResolvedValueOnce({
      data: {
        code: 200,
        data: [rawAccount(1, "uno.alias"), rawAccount(2, "dos.alias")],
      },
    });
    const store = renderHome();
    const select = await screen.findByLabelText("Cuenta");
    fireEvent.change(select, { target: { value: "ext-2" } });
    expect(store.getState().account.selectedId).toBe("ext-2");
  });

  it("offers a retry on errors", async () => {
    get.mockRejectedValueOnce({ response: { status: 500, data: {} } });
    get.mockResolvedValueOnce({ data: { code: 200, data: [] } });
    renderHome();
    fireEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Activar cuenta CVU")).toBeTruthy();
  });
});
