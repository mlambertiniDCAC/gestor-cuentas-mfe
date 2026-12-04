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

const completar = ({ mail, password, repetir }) => {
  fireEvent.change(screen.getByPlaceholderText("tu@mail.com"), {
    target: { value: mail },
  });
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
    completar({ mail: "ana@ejemplo.com", password: "secreta123" });
    fireEvent.click(
      screen.getByRole("button", { name: "Crear mi contraseña" })
    );

    await waitFor(() =>
      expect(store.getState().auth.token).toBe("uuid-sesion")
    );
    expect(post).toHaveBeenCalledWith("/v1/auth/setear-contrasena", {
      token: "tok-abc",
      mail: "ana@ejemplo.com",
      password: "secreta123",
    });
  });

  it("no manda nada si las contraseñas no coinciden", async () => {
    get.mockResolvedValueOnce({ data: { vigente: true } });
    conToken("tok-abc");

    renderPage();
    await screen.findByPlaceholderText("Al menos 8 caracteres");
    completar({
      mail: "ana@ejemplo.com",
      password: "secreta123",
      repetir: "otra12345",
    });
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
    completar({ mail: "ana@ejemplo.com", password: "corta" });
    fireEvent.click(
      screen.getByRole("button", { name: "Crear mi contraseña" })
    );

    expect(await screen.findByText("Al menos 8 caracteres")).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });

  it("un mail que no coincide deja el formulario en pantalla para corregirlo", async () => {
    get.mockResolvedValueOnce({ data: { vigente: true } });
    post.mockRejectedValueOnce({
      response: {
        status: 400,
        data: {
          error: { message: "el mail no coincide con el de la invitación" },
        },
      },
    });
    conToken("tok-abc");

    renderPage();
    await screen.findByPlaceholderText("Al menos 8 caracteres");
    completar({ mail: "otra@ejemplo.com", password: "secreta123" });
    fireEvent.click(
      screen.getByRole("button", { name: "Crear mi contraseña" })
    );

    expect(
      await screen.findByText("el mail no coincide con el de la invitación")
    ).toBeTruthy();
    expect(screen.getByPlaceholderText("Al menos 8 caracteres")).toBeTruthy();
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
    expect(
      screen.getByRole("button", { name: "Mandame otro link" })
    ).toBeTruthy();
    expect(screen.queryByPlaceholderText("Al menos 8 caracteres")).toBeNull();
  });

  it("un link ya usado también manda a pedir otro, no se queda colgado", async () => {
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
    completar({ mail: "ana@ejemplo.com", password: "secreta123" });
    fireEvent.click(
      screen.getByRole("button", { name: "Crear mi contraseña" })
    );

    expect(
      await screen.findByRole("button", { name: "Mandame otro link" })
    ).toBeTruthy();
  });

  it("sin token en la URL no consulta nada y ofrece pedir el link", async () => {
    conToken(null);

    renderPage();

    expect(get).not.toHaveBeenCalled();
    expect(
      await screen.findByRole("button", { name: "Mandame otro link" })
    ).toBeTruthy();
  });

  it("el reenvío contesta lo mismo siempre: no dice si el mail existe", async () => {
    conToken(null);
    post.mockRejectedValueOnce({ response: { status: 500 } });

    renderPage();
    fireEvent.change(screen.getByPlaceholderText("tu@mail.com"), {
      target: { value: "cualquiera@ejemplo.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Mandame otro link" }));

    expect(
      await screen.findByText(
        "Si ese mail tiene una cuenta pendiente, te llega un link nuevo en unos minutos."
      )
    ).toBeTruthy();
    expect(post).toHaveBeenCalledWith("/v1/auth/setear-contrasena/reenviar", {
      mail: "cualquiera@ejemplo.com",
    });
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
