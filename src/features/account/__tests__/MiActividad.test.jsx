import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { lightTheme } from "../../../assets/themes";
import MiActividad, { FILAS_CARGANDO } from "../components/MiActividad";
import { agruparPorDia, fechaLarga } from "../lib/actividad";

const movimiento = (id, extra = {}) => ({
  id: String(id),
  cursor: `cursor-${id}`,
  dia: "2026-11-29",
  diaTexto: "29 de Noviembre",
  contraparte: `destino-${id}`,
  concepto: "",
  montoFormateado: `- $ ${id}.000,00`,
  esCredito: false,
  estado: null,
  tono: null,
  sinEfecto: false,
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

  it("agrupa bajo la fecha, que aparece una sola vez por día", () => {
    renderCon([
      movimiento(1),
      movimiento(2),
      movimiento(3, { dia: "2026-11-28" }),
    ]);
    expect(screen.getAllByText("29 de noviembre")).toHaveLength(1);
    expect(screen.getAllByText("28 de noviembre")).toHaveLength(1);
  });

  it("muestra el concepto del movimiento", () => {
    renderCon([movimiento(1, { concepto: "Flete de noviembre" })]);
    expect(screen.getByText("Flete de noviembre")).toBeTruthy();
  });

  it("abre la fila con la inicial del destino", () => {
    renderCon([movimiento(1, { contraparte: "panaderia.alias" })]);
    expect(screen.getByText("p")).toBeTruthy();
  });

  it("un destino sin letras no se convierte en una inicial sin sentido", () => {
    renderCon([movimiento(1, { contraparte: "0000076300000012345678" })]);
    expect(screen.queryByText("0")).toBeNull();
  });

  it("sin contraparte no deja la fila muda", () => {
    renderCon([movimiento(1, { contraparte: "" })]);
    expect(screen.getByText("Movimiento")).toBeTruthy();
  });

  it("un ingreso sin contraparte se llama ingreso", () => {
    renderCon([movimiento(1, { contraparte: "", esCredito: true })]);
    expect(screen.getByText("Ingreso")).toBeTruthy();
  });

  it("el monto de un ingreso lleva el más adelante", () => {
    renderCon([
      movimiento(1, { esCredito: true, montoFormateado: "$ 5.000,00" }),
    ]);
    expect(screen.getByText("+ $ 5.000")).toBeTruthy();
  });

  it("el monto de un pago va sin signo, como lo manda el back", () => {
    renderCon([movimiento(1, { montoFormateado: "$ 5.000,00" })]);
    expect(screen.getByText("$ 5.000")).toBeTruthy();
  });

  it("muestra el estado de lo que todavía no cerró", () => {
    renderCon([
      movimiento(1, { estado: "Pendiente de autorización", tono: "warning" }),
    ]);
    expect(screen.getByText("Pendiente de autorización")).toBeTruthy();
  });

  it("no le cuelga un cartel a lo que salió bien", () => {
    renderCon([movimiento(1, { estado: "Completado", tono: "success" })]);
    expect(screen.queryByText("Completado")).toBeNull();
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

  it("con la lista vacía y un error muestra el error, no el vacío", () => {
    renderCon([], { error: "No pudimos traer tu actividad." });
    expect(screen.getByText("No pudimos traer tu actividad.")).toBeTruthy();
    expect(screen.queryByText("Todavía no hay movimientos")).toBeNull();
  });

  it("un error no borra las filas que ya están en pantalla", () => {
    renderCon([movimiento(1)], { error: "No pudimos traer tu actividad." });
    expect(screen.getByText("destino-1")).toBeTruthy();
  });

  it("abre el movimiento al que se le hace click", () => {
    const onAbrir = vi.fn();
    renderCon([movimiento(1)], { onAbrir });
    fireEvent.click(screen.getByText("destino-1"));
    expect(onAbrir).toHaveBeenCalledTimes(1);
    expect(onAbrir.mock.calls[0][0].id).toBe("1");
  });

  it("también se abre con el teclado", () => {
    const onAbrir = vi.fn();
    renderCon([movimiento(1)], { onAbrir });
    fireEvent.keyDown(screen.getAllByRole("button")[1], { key: "Enter" });
    expect(onAbrir).toHaveBeenCalledTimes(1);
  });

  it("sin a dónde ir, la fila no se anuncia como botón", () => {
    renderCon([movimiento(1)]);
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("lleva al listado completo", () => {
    const onVerTodo = renderCon([movimiento(1)]);
    fireEvent.click(screen.getByRole("button", { name: "Ver todos" }));
    expect(onVerTodo).toHaveBeenCalledTimes(1);
  });
});

describe("agruparPorDia", () => {
  it("junta los consecutivos del mismo día y corta cuando cambia", () => {
    const dias = agruparPorDia([
      movimiento(1),
      movimiento(2),
      movimiento(3, { dia: "2026-11-28" }),
    ]);
    expect(dias).toHaveLength(2);
    expect(dias[0].items).toHaveLength(2);
    expect(dias[1].items).toHaveLength(1);
  });

  it("un día que no se entiende cae al texto que mandó el back", () => {
    const dias = agruparPorDia([movimiento(1, { dia: "no-es-un-dia" })]);
    expect(dias[0].titulo).toBe("29 de Noviembre");
  });
});

describe("fechaLarga", () => {
  it("escribe el día y el mes en castellano", () => {
    expect(fechaLarga("2026-11-29")).toBe("29 de noviembre");
  });

  it("no se corre un día por la zona horaria", () => {
    expect(fechaLarga("2026-01-01")).toBe("1 de enero");
  });

  it("agrega el año cuando no es el actual", () => {
    expect(fechaLarga("2019-03-04")).toBe("4 de marzo de 2019");
  });

  it("devuelve vacío con un día inválido", () => {
    expect(fechaLarga("cualquier cosa")).toBe("");
  });
});
