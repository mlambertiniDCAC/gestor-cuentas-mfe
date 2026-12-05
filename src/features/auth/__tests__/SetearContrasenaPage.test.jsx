import { StrictMode } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import { lightTheme } from "../../../assets/themes";

const get = vi.fn();
const post = vi.fn();
vi.mock("../../../lib/axiosInstance", () => ({
  default: {
    get: (...a) => get(...a),
    post: (...a) => post(...a),
  },
}));

const { default: authReducer } = await import("../authSlice");
const { default: SetearContrasenaPage } =
  await import("../SetearContrasenaPage");

const conToken = (token) => {
  window.history.replaceState(
    {},
    "",
    token ? `/setear-contrasena?token=${token}` : "/setear-contrasena"
  );
};

const renderPage = () => {
  const store = configureStore({ reducer: { auth: authReducer } });
  render(
    <Provider store={store}>
      <ThemeProvider theme={lightTheme}>
        <BrowserRouter>
          <SetearContrasenaPage />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
  return store;
};

const completar = ({ password, repetir }) => {
  fireEvent.change(screen.getByPlaceholderText("Al menos 8 caracteres"), {
    target: { value: password },
  });
  fireEvent.change(screen.getByPlaceholderText("La misma otra vez"), {
    target: { value: repetir ?? password },
  });
};

describe("SetearContrasenaPage", () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    localStorage.clear();
  });

  it("saca el token de la URL en cuanto lo lee: es una credencial", async () => {
    get.mockResolvedValueOnce({ data: { vigente: true } });
    conToken("tok-abc");

    renderPage();

    expect(window.location.search).toBe("");
    await waitFor(() =>
      expect(get).toHaveBeenCalledWith("/v1/auth/setear-contrasena", {
        params: { token: "tok-abc" },
      })
    );
  });

  it("con el link vigente crea la contraseña y deja la sesión abierta", async () => {
    get.mockResolvedValueOnce({ data: { vigente: true } });
    post.mockResolvedValueOnce({ data: { token: "uuid-sesion" } });
    conToken("tok-abc");

    const store = renderPage();
    await screen.findByPlaceholderText("Al menos 8 caracteres");
    completar({ password: "secreta123" });
    fireEvent.click(
      screen.getByRole("button", { name: "Crear mi contraseña" })
    );

    await waitFor(() =>
      expect(store.getState().auth.token).toBe("uuid-sesion")
    );
    expect(post).toHaveBeenCalledWith("/v1/auth/setear-contrasena", {
      token: "tok-abc",
      password: "secreta123",
    });
  });

  it("no pide el mail: el token ya dice de quién es el link", async () => {
    get.mockResolvedValueOnce({ data: { vigente: true } });
    conToken("tok-abc");

    renderPage();
    await screen.findByPlaceholderText("Al menos 8 caracteres");

    expect(screen.queryByPlaceholderText("tu@mail.com")).toBeNull();
  });

  it("no manda nada si las contraseñas no coinciden", async () => {
    get.mockResolvedValueOnce({ data: { vigente: true } });
    conToken("tok-abc");

    renderPage();
    await screen.findByPlaceholderText("Al menos 8 caracteres");
    completar({ password: "secreta123", repetir: "otra12345" });
    fireEvent.click(
      screen.getByRole("button", { name: "Crear mi contraseña" })
    );

    expect(
      await screen.findByText("Las contraseñas no coinciden")
    ).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });

  it("no manda nada si la contraseña es corta", async () => {
    get.mockResolvedValueOnce({ data: { vigente: true } });
    conToken("tok-abc");

    renderPage();
    await screen.findByPlaceholderText("Al menos 8 caracteres");
    completar({ password: "corta" });
    fireEvent.click(
      screen.getByRole("button", { name: "Crear mi contraseña" })
    );

    expect(await screen.findByText("Al menos 8 caracteres")).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });

  it("un link vencido saca el formulario y ofrece pedir otro", async () => {
    get.mockRejectedValueOnce({
      response: {
        status: 410,
        data: { error: { message: "el link venció o no existe" } },
      },
    });
    conToken("tok-viejo");

    renderPage();

    expect(await screen.findByText("el link venció o no existe")).toBeTruthy();
    expect(screen.getByText(/Escribinos a De Campo A Campo/)).toBeTruthy();
    expect(screen.queryByPlaceholderText("Al menos 8 caracteres")).toBeNull();
  });

  it("un link ya usado también manda a contactarnos, no se queda colgado", async () => {
    get.mockResolvedValueOnce({ data: { vigente: true } });
    post.mockRejectedValueOnce({
      response: {
        status: 409,
        data: { error: { message: "ese link ya se usó" } },
      },
    });
    conToken("tok-abc");

    renderPage();
    await screen.findByPlaceholderText("Al menos 8 caracteres");
    completar({ password: "secreta123" });
    fireEvent.click(
      screen.getByRole("button", { name: "Crear mi contraseña" })
    );

    expect(
      await screen.findByText(/Escribinos a De Campo A Campo/)
    ).toBeTruthy();
  });

  it("sin token en la URL no consulta nada y manda a contactarnos", async () => {
    conToken(null);

    renderPage();

    expect(get).not.toHaveBeenCalled();
    expect(
      await screen.findByText(/Escribinos a De Campo A Campo/)
    ).toBeTruthy();
  });

  it("la pantalla no ofrece pedir el link sola: no hay formulario ni POST", async () => {
    conToken(null);

    renderPage();
    await screen.findByText(/Escribinos a De Campo A Campo/);

    expect(screen.queryByPlaceholderText("tu@mail.com")).toBeNull();
    expect(screen.queryByRole("button", { name: /link/i })).toBeNull();
    expect(post).not.toHaveBeenCalled();
  });

  it("sobrevive al doble montaje de StrictMode, que corre el efecto dos veces", async () => {
    get.mockResolvedValue({ data: { vigente: true } });
    conToken("tok-abc");
    const store = configureStore({ reducer: { auth: authReducer } });

    render(
      <StrictMode>
        <Provider store={store}>
          <ThemeProvider theme={lightTheme}>
            <BrowserRouter>
              <SetearContrasenaPage />
            </BrowserRouter>
          </ThemeProvider>
        </Provider>
      </StrictMode>
    );

    expect(
      await screen.findByPlaceholderText("Al menos 8 caracteres")
    ).toBeTruthy();
    await waitFor(() =>
      expect(store.getState().auth.tokenDeContrasena).toBe("tok-abc")
    );
    expect(
      screen.queryByRole("button", { name: "Mandame otro link" })
    ).toBeNull();
  });
});
