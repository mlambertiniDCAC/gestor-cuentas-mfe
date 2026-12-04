import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { ThemeProvider } from "styled-components";
import { lightTheme } from "../../../assets/themes";

const post = vi.fn();
vi.mock("../../../lib/axiosInstance", () => ({
  default: { post: (...a) => post(...a) },
}));

const { default: authReducer } = await import("../authSlice");
const { default: LoginPage } = await import("../LoginPage");

const onRegistrar = vi.fn();

const renderPage = () => {
  onRegistrar.mockReset();
  const store = configureStore({ reducer: { auth: authReducer } });
  render(
    <Provider store={store}>
      <ThemeProvider theme={lightTheme}>
        <LoginPage onRegistrar={onRegistrar} />
      </ThemeProvider>
    </Provider>
  );
  return store;
};

describe("LoginPage", () => {
  it("logs in with mail and password", async () => {
    post.mockResolvedValueOnce({ data: { token: "tok" } });
    const store = renderPage();
    fireEvent.change(screen.getByPlaceholderText("tu@mail.com"), {
      target: { value: "a@b.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Tu contraseña"), {
      target: { value: "secreta" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    await waitFor(() => expect(store.getState().auth.token).toBe("tok"));
  });

  it("ofrece el registro dentro del MFE cuando el mail no tiene cuenta PSP", async () => {
    const openSpy = vi.spyOn(window, "open").mockReturnValue(null);
    post.mockRejectedValueOnce({
      response: {
        status: 401,
        data: { message: "no existe una cuenta PSP para ese mail" },
      },
    });
    const store = renderPage();
    fireEvent.change(screen.getByPlaceholderText("tu@mail.com"), {
      target: { value: "nuevo@b.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Tu contraseña"), {
      target: { value: "secreta" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    const boton = await screen.findByRole("button", {
      name: "Crear mi cuenta PSP",
    });
    fireEvent.click(boton);
    await waitFor(() => expect(onRegistrar).toHaveBeenCalledTimes(1));
    expect(openSpy).not.toHaveBeenCalled();
    expect(store.getState().auth.token).toBeNull();
    openSpy.mockRestore();
  });

  it("no abre ninguna pestaña con la contraseña equivocada", async () => {
    const openSpy = vi.spyOn(window, "open").mockReturnValue(null);
    post.mockRejectedValueOnce({
      response: {
        status: 401,
        data: { message: "mail o contraseña incorrectos" },
      },
    });
    renderPage();
    fireEvent.change(screen.getByPlaceholderText("tu@mail.com"), {
      target: { value: "a@b.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Tu contraseña"), {
      target: { value: "x" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(
      await screen.findByText("mail o contraseña incorrectos")
    ).toBeTruthy();
    expect(openSpy).not.toHaveBeenCalled();
    expect(screen.queryByText("Crear mi cuenta PSP")).toBeNull();
    openSpy.mockRestore();
  });

  it("shows the API error", async () => {
    post.mockRejectedValueOnce({
      response: { status: 401, data: { message: "credenciales inválidas" } },
    });
    renderPage();
    fireEvent.change(screen.getByPlaceholderText("tu@mail.com"), {
      target: { value: "a@b.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Tu contraseña"), {
      target: { value: "x" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(await screen.findByText("credenciales inválidas")).toBeTruthy();
  });

  it("ofrece reenviar el link cuando el login dice que falta la contraseña", async () => {
    post.mockRejectedValueOnce({
      response: {
        status: 403,
        data: {
          error: {
            message: "falta la contraseña",
            motivo: "CONTRASENA_PENDIENTE",
          },
        },
      },
    });
    const store = renderPage();
    fireEvent.change(screen.getByPlaceholderText("tu@mail.com"), {
      target: { value: "ana@b.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Tu contraseña"), {
      target: { value: "secreta" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    const boton = await screen.findByRole("button", {
      name: "Reenviarme el link",
    });
    await waitFor(() =>
      expect(store.getState().auth.contrasenaPendiente).toBe(true)
    );

    post.mockResolvedValueOnce({ data: {} });
    fireEvent.click(boton);

    expect(
      await screen.findByText(
        "Si ese mail tiene una cuenta pendiente, te llega un link nuevo en unos minutos."
      )
    ).toBeTruthy();
    expect(post).toHaveBeenLastCalledWith(
      "/v1/auth/setear-contrasena/reenviar",
      { mail: "ana@b.com" }
    );
  });
});
