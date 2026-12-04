import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { lightTheme } from "../../../assets/themes";
import MiActividad, { FILAS_CARGANDO, TOPE } from "../components/MiActividad";
import { agruparPorDia, fechaLarga } from "../lib/actividad";

const movimiento = (id, extra = {}) => ({
  id,
  contraparte: `destino-${id}`,
  detalle: "",
  fechaTexto: "29/11/2026",
  fechaCreacion: "2026-11-29T12:00:00.000Z",
  montoFormateado: `- $ ${id}.000,00`,
  esCredito: false,
  ...extra,
});

const renderCon = (movimientos, props = {}) => {
  const onVerTodo = props.onVerTodo ?? vi.fn();
  render(
    <ThemeProvider theme={lightTheme}>
      <MiActividad movimientos={movimientos} onVerTodo={onVerTodo} {...props} />
    </ThemeProvider>
  );
  return onVerTodo;
};

describe("MiActividad", () => {
  it("se llama Mi Actividad", () => {
    renderCon([movimiento(1)]);
    expect(screen.getByText("Mi Actividad")).toBeTruthy();
  });

  it(`muestra como mucho ${TOPE} movimientos`, () => {
    const muchos = Array.from({ length: 9 }, (_, i) => movimiento(i + 1));
    renderCon(muchos);
    expect(screen.getByText("destino-1")).toBeTruthy();
    expect(screen.getByText(`destino-${TOPE}`)).toBeTruthy();
    expect(screen.queryByText(`destino-${TOPE + 1}`)).toBeNull();
  });

  it("agrupa bajo la fecha, que aparece una sola vez por día", () => {
    renderCon([
      movimiento(1),
      movimiento(2),
      movimiento(3, {
        fechaTexto: "28/11/2026",
        fechaCreacion: "2026-11-28T12:00:00.000Z",
      }),
    ]);
    expect(screen.getAllByText("29 de noviembre")).toHaveLength(1);
    expect(screen.getAllByText("28 de noviembre")).toHaveLength(1);
  });

  it("distingue un ingreso de una transferencia", () => {
    renderCon([
      movimiento(1, { esCredito: true, montoFormateado: "+ $ 5.000,00" }),
    ]);
    expect(screen.getByText("Ingreso")).toBeTruthy();
    expect(screen.queryByText("Transferencia")).toBeNull();
  });

  it("sin actividad lo dice y no ofrece ver todos", () => {
    renderCon([]);
    expect(screen.getByText("Todavía no hay movimientos")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Ver todos" })).toBeNull();
  });

  it("mientras carga muestra el esqueleto y no afirma que no hay actividad", () => {
    renderCon([], { cargando: true });
    expect(screen.getAllByRole("listitem", { hidden: true })).toHaveLength(
      FILAS_CARGANDO
    );
    expect(screen.queryByText("Todavía no hay movimientos")).toBeNull();
  });

  it("lleva al listado completo", () => {
    const onVerTodo = renderCon([movimiento(1)]);
    fireEvent.click(screen.getByRole("button", { name: "Ver todos" }));
    expect(onVerTodo).toHaveBeenCalledTimes(1);
  });

  it("sin contraparte ni detalle no deja la fila muda", () => {
    renderCon([movimiento(1, { contraparte: "", detalle: "" })]);
    expect(screen.getByText("Movimiento")).toBeTruthy();
  });

  it("abre la fila con la inicial del destino", () => {
    renderCon([movimiento(1, { contraparte: "panaderia.alias" })]);
    expect(screen.getByText("p")).toBeTruthy();
  });

  it("un destino sin letras no se convierte en una inicial sin sentido", () => {
    renderCon([movimiento(1, { contraparte: "0000076300000012345678" })]);
    expect(screen.queryByText("0")).toBeNull();
  });

  it("el concepto escrito en el pago le gana al texto del tipo", () => {
    renderCon([movimiento(1, { detalle: "Flete de noviembre" })]);
    expect(screen.getByText("Flete de noviembre")).toBeTruthy();
    expect(screen.queryByText("Transferencia")).toBeNull();
  });
});

describe("agruparPorDia", () => {
  it("junta los consecutivos del mismo día y corta cuando cambia", () => {
    const dias = agruparPorDia([
      movimiento(1),
      movimiento(2),
      movimiento(3, {
        fechaTexto: "28/11/2026",
        fechaCreacion: "2026-11-28T12:00:00.000Z",
      }),
    ]);
    expect(dias).toHaveLength(2);
    expect(dias[0].items).toHaveLength(2);
    expect(dias[1].items).toHaveLength(1);
  });

  it("una fecha inválida cae al texto corto en vez de romper", () => {
    const dias = agruparPorDia([
      movimiento(1, { fechaCreacion: "no-es-fecha" }),
    ]);
    expect(dias[0].titulo).toBe("29/11/2026");
  });
});

describe("fechaLarga", () => {
  it("escribe el día y el mes en castellano", () => {
    expect(fechaLarga("2026-11-29T12:00:00.000Z")).toBe("29 de noviembre");
  });

  it("devuelve vacío con una fecha inválida", () => {
    expect(fechaLarga("cualquier cosa")).toBe("");
  });
});
