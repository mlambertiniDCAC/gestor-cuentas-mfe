import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { lightTheme } from "../../../assets/themes";
import UltimosMovimientos, { TOPE } from "../components/UltimosMovimientos";

const movimiento = (id, extra = {}) => ({
  id,
  contraparte: `destino-${id}`,
  detalle: "",
  fechaTexto: "29/11/2026",
  montoFormateado: `- $ ${id}.000,00`,
  esCredito: false,
  ...extra,
});

const renderCon = (movimientos, onVerTodo = vi.fn()) => {
  render(
    <ThemeProvider theme={lightTheme}>
      <UltimosMovimientos movimientos={movimientos} onVerTodo={onVerTodo} />
    </ThemeProvider>
  );
  return onVerTodo;
};

describe("UltimosMovimientos", () => {
  it(`muestra como mucho ${TOPE} movimientos`, () => {
    const muchos = Array.from({ length: 9 }, (_, i) => movimiento(i + 1));
    renderCon(muchos);
    expect(screen.getByText("destino-1")).toBeTruthy();
    expect(screen.getByText(`destino-${TOPE}`)).toBeTruthy();
    expect(screen.queryByText(`destino-${TOPE + 1}`)).toBeNull();
  });

  it("sin movimientos lo dice y no ofrece ver todos", () => {
    renderCon([]);
    expect(
      screen.getByText("Todavía no hay movimientos en esta cuenta.")
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Ver todos" })).toBeNull();
  });

  it("mientras carga no afirma que no hay movimientos", () => {
    render(
      <ThemeProvider theme={lightTheme}>
        <UltimosMovimientos movimientos={[]} onVerTodo={vi.fn()} cargando />
      </ThemeProvider>
    );
    expect(screen.getByText("Buscando tus movimientos…")).toBeTruthy();
    expect(
      screen.queryByText("Todavía no hay movimientos en esta cuenta.")
    ).toBeNull();
  });

  it("lleva al listado completo", () => {
    const onVerTodo = renderCon([movimiento(1)]);
    fireEvent.click(screen.getByRole("button", { name: "Ver todos" }));
    expect(onVerTodo).toHaveBeenCalledTimes(1);
  });

  it("cuando no hay contraparte cae al detalle", () => {
    renderCon([movimiento(1, { contraparte: "", detalle: "Acreditación" })]);
    expect(screen.getByText("Acreditación")).toBeTruthy();
  });

  it("sin contraparte ni detalle no deja la fila muda", () => {
    renderCon([movimiento(1, { contraparte: "", detalle: "" })]);
    expect(screen.getByText("Movimiento")).toBeTruthy();
  });
});
