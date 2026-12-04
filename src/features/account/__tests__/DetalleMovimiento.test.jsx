import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { lightTheme } from "../../../assets/themes";
import DetalleMovimiento from "../components/DetalleMovimiento";

const movimiento = (extra = {}) => ({
  id: "202",
  contraparte: "qa.test.psp",
  concepto: "Transf. Cuenta Terceros",
  conceptoEscrito: "",
  montoFormateado: "$ 10,00",
  esCredito: false,
  estado: "Completado",
  tono: "success",
  sinEfecto: false,
  metodoPago: "Transferencia Cuenta Terceros",
  motivo: "Varios",
  fechaCreado: "03/12/2026 a las 15:37 hs",
  fechaAutorizado: "03/12/2026 a las 15:38 hs",
  fechaEjecucion: "03/12/2026",
  desglose: {
    transferido: "$ 10,00",
    impuestos: "$ 0,06",
    total: "$ 10,06",
  },
  ...extra,
});

const renderCon = (datos, props = {}) => {
  const onVolver = props.onVolver ?? vi.fn();
  render(
    <ThemeProvider theme={lightTheme}>
      <DetalleMovimiento movimiento={datos} onVolver={onVolver} {...props} />
    </ThemeProvider>
  );
  return onVolver;
};

describe("DetalleMovimiento", () => {
  it("encabeza con el método de pago y el importe", () => {
    renderCon(movimiento());
    expect(screen.getByText("Transferencia Cuenta Terceros")).toBeTruthy();
    expect(screen.getByText("$ 10")).toBeTruthy();
  });

  it("muestra el desglose completo", () => {
    renderCon(movimiento());
    expect(screen.getByText("Monto transferido")).toBeTruthy();
    expect(screen.getByText("$ 0,06")).toBeTruthy();
    expect(screen.getByText("$ 10,06")).toBeTruthy();
  });

  it("al ingreso le dice acreditado, no transferido", () => {
    renderCon(movimiento({ esCredito: true }));
    expect(screen.getByText("Monto acreditado")).toBeTruthy();
    expect(screen.queryByText("Monto transferido")).toBeNull();
  });

  it("el ingreso lleva el más adelante del importe", () => {
    renderCon(movimiento({ esCredito: true, montoFormateado: "$ 5.000,00" }));
    expect(screen.getByText("+ $ 5.000")).toBeTruthy();
  });

  it("no repite el método de pago como concepto", () => {
    renderCon(movimiento());
    expect(screen.getAllByText("Transferencia Cuenta Terceros")).toHaveLength(
      1
    );
    expect(screen.queryByText("Transf. Cuenta Terceros")).toBeNull();
  });

  it("muestra el concepto cuando la persona escribió uno", () => {
    renderCon(movimiento({ conceptoEscrito: "Flete de noviembre" }));
    expect(screen.getByText("Flete de noviembre")).toBeTruthy();
  });

  it("no deja filas vacías de un movimiento sin destinatario ni motivo", () => {
    renderCon(movimiento({ contraparte: "", motivo: "" }));
    expect(screen.queryByText("Destinatario")).toBeNull();
    expect(screen.queryByText("Motivo")).toBeNull();
    expect(screen.getByText("N° de movimiento")).toBeTruthy();
  });

  it("muestra el ID de transacción y el número de operación del comprobante", () => {
    renderCon(movimiento(), {
      comprobante: { idTransaccion: "1-2-3-4", numeroOperacion: "202" },
    });
    expect(screen.getByText("ID de transacción")).toBeTruthy();
    expect(screen.getByText("1-2-3-4")).toBeTruthy();
    expect(screen.getByText("N° de operación")).toBeTruthy();
  });

  it("sin comprobante no deja las filas de los identificadores vacías", () => {
    renderCon(movimiento());
    expect(screen.queryByText("ID de transacción")).toBeNull();
    expect(screen.queryByText("N° de operación")).toBeNull();
  });

  it("el nombre del comprobante le gana al alias, que queda debajo", () => {
    renderCon(movimiento(), {
      comprobante: {
        destinatario: { nombre: "GNC Sociedad", banco: "BANCO INDUSTRIAL" },
      },
    });
    expect(screen.getByText("GNC Sociedad")).toBeTruthy();
    expect(screen.getByText("qa.test.psp")).toBeTruthy();
    expect(screen.getByText("BANCO INDUSTRIAL")).toBeTruthy();
  });

  it("sin comprobante el destinatario sigue siendo el alias", () => {
    renderCon(movimiento());
    expect(screen.getByText("qa.test.psp")).toBeTruthy();
    expect(screen.queryByText("Banco")).toBeNull();
  });

  it("en un ingreso la contraparte es el remitente", () => {
    renderCon(movimiento({ esCredito: true, contraparte: "" }), {
      comprobante: {
        remitente: { nombre: "Rojos", banco: "Plataforma (PSP)" },
        destinatario: { nombre: "GNC Sociedad", banco: "BANCO INDUSTRIAL" },
      },
    });
    expect(screen.getByText("Remitente")).toBeTruthy();
    expect(screen.getByText("Rojos")).toBeTruthy();
    expect(screen.queryByText("GNC Sociedad")).toBeNull();
  });

  it("vuelve al listado", () => {
    const onVolver = renderCon(movimiento());
    fireEvent.click(screen.getByRole("button", { name: /Volver/ }));
    expect(onVolver).toHaveBeenCalledTimes(1);
  });
});
