import { describe, it, expect } from "vitest";
import { adaptActividad } from "../lib/actividadAdapter";

const crudo = (extra = {}) => ({
  id: 1001,
  cursor: "abc",
  fecha_creacion: "2026-01-15T14:00:00.000000Z",
  fecha: "15 de Enero",
  fechaRaw: "2026-01-15",
  monto: 1000,
  montoFormateado: "$ 1.000,00",
  detalle: null,
  conceptoRef: null,
  metodoPagoText: "Transferencia Cuenta Terceros",
  metodoPagoTextCorto: "Transf. Cuenta Terceros",
  estadoMovimiento: "REALIZADO",
  estadoTransaccion: null,
  type: "egreso",
  cuentaDestinoAlias: "panaderia.alias",
  cuentaDestinoCvu: "0000076300000012345678",
  ...extra,
});

describe("adaptActividad", () => {
  it("el destino es el alias y, si no hay, el CVU", () => {
    expect(adaptActividad(crudo()).contraparte).toBe("panaderia.alias");
    expect(
      adaptActividad(crudo({ cuentaDestinoAlias: null })).contraparte
    ).toBe("0000076300000012345678");
  });

  it("el concepto escrito gana, y sin concepto queda el método de pago", () => {
    expect(adaptActividad(crudo({ conceptoRef: "Flete" })).concepto).toBe(
      "Flete"
    );
    expect(
      adaptActividad(crudo({ conceptoRef: "Flete", detalle: "otra cosa" }))
        .concepto
    ).toBe("Flete");
    expect(adaptActividad(crudo({ detalle: "Flete" })).concepto).toBe("Flete");
    expect(adaptActividad(crudo()).concepto).toBe("Transf. Cuenta Terceros");
    expect(adaptActividad(crudo({ metodoPagoTextCorto: null })).concepto).toBe(
      "Transferencia Cuenta Terceros"
    );
  });

  it("un ingreso se reconoce por el tipo", () => {
    expect(adaptActividad(crudo({ type: "ingreso" })).esCredito).toBe(true);
    expect(adaptActividad(crudo()).esCredito).toBe(false);
  });

  it("la transacción bancaria manda sobre el estado del movimiento", () => {
    const movimiento = adaptActividad(
      crudo({ estadoMovimiento: "ENVIADO", estadoTransaccion: "COMPLETED" })
    );
    expect(movimiento.estado).toBe("Completado");
    expect(movimiento.tono).toBe("success");
  });

  it("sin transacción el estado sale del movimiento", () => {
    const movimiento = adaptActividad(
      crudo({ estadoMovimiento: "PENDIENTE_AUTORIZACION" })
    );
    expect(movimiento.estado).toBe("Pendiente de autorización");
    expect(movimiento.tono).toBe("warning");
  });

  it("lo cancelado y lo rechazado quedan marcados como sin efecto", () => {
    expect(
      adaptActividad(crudo({ estadoMovimiento: "CANCELADO" })).sinEfecto
    ).toBe(true);
    expect(
      adaptActividad(crudo({ estadoTransaccion: "FAILED" })).sinEfecto
    ).toBe(true);
    expect(adaptActividad(crudo()).sinEfecto).toBe(false);
  });

  it("un estado que no conocemos no inventa un cartel", () => {
    const movimiento = adaptActividad(
      crudo({ estadoMovimiento: "LO_QUE_SEA" })
    );
    expect(movimiento.estado).toBeNull();
    expect(movimiento.tono).toBeNull();
  });

  it("solo está ejecutado con el movimiento y la transacción cerrados", () => {
    expect(
      adaptActividad(crudo({ estadoTransaccion: "COMPLETED" })).ejecutado
    ).toBe(true);
    expect(adaptActividad(crudo()).ejecutado).toBe(false);
    expect(
      adaptActividad(
        crudo({ estadoMovimiento: "ENVIADO", estadoTransaccion: "COMPLETED" })
      ).ejecutado
    ).toBe(false);
  });

  it("guarda el cursor y el día con los que se pagina y se agrupa", () => {
    const movimiento = adaptActividad(crudo());
    expect(movimiento.cursor).toBe("abc");
    expect(movimiento.dia).toBe("2026-01-15");
    expect(movimiento.diaTexto).toBe("15 de Enero");
  });
});
