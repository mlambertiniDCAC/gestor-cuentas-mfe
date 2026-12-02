import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { lightTheme } from "../../../assets/themes";
import LandingPage from "../pages/LandingPage";
import { BAJADA_MARCA, BENEFICIOS, HERO, PASOS } from "../lib/contenido";

const onIngresar = vi.fn();
const onRegistrarme = vi.fn();

const renderLanding = () => {
  render(
    <ThemeProvider theme={lightTheme}>
      <LandingPage onIngresar={onIngresar} onRegistrarme={onRegistrarme} />
    </ThemeProvider>
  );
};

beforeEach(() => {
  onIngresar.mockReset();
  onRegistrarme.mockReset();
});

describe("LandingPage", () => {
  it("presenta el producto y lo que hace", () => {
    renderLanding();
    expect(screen.getAllByText(BAJADA_MARCA).length).toBe(1);
    expect(screen.getByText(HERO.pregunta)).toBeTruthy();
    expect(screen.getByText(HERO.remate)).toBeTruthy();
    expect(screen.getAllByText(/Pedro Genta/).length).toBeGreaterThan(0);
  });

  it("muestra los beneficios y los pasos del camino", () => {
    renderLanding();
    BENEFICIOS.forEach(({ titulo }) =>
      expect(screen.getByText(titulo)).toBeTruthy()
    );
    PASOS.forEach(({ titulo }) =>
      expect(screen.getByText(titulo)).toBeTruthy()
    );
  });

  it("quien se quiere registrar va al onboarding", () => {
    renderLanding();
    fireEvent.click(screen.getAllByRole("button", { name: "Registrarme" })[0]);
    expect(onRegistrarme).toHaveBeenCalledTimes(1);
    expect(onIngresar).not.toHaveBeenCalled();
  });

  it("quien ya tiene cuenta va derecho al login", () => {
    renderLanding();
    fireEvent.click(screen.getAllByRole("button", { name: "Ingresar" })[0]);
    expect(onIngresar).toHaveBeenCalledTimes(1);
    expect(onRegistrarme).not.toHaveBeenCalled();
  });

  it("ofrece las dos puertas también en el hero", () => {
    renderLanding();
    fireEvent.click(screen.getByRole("button", { name: "Ya tengo cuenta" }));
    expect(onIngresar).toHaveBeenCalledTimes(1);
  });
});
