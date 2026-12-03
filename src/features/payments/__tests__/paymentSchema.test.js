import { describe, it, expect } from "vitest";
import {
  buildPaymentSchema,
  PAYMENT_INITIAL_VALUES,
  isFutureDate,
  tipoDeDestino,
} from "../lib/paymentSchema";

const today = new Date(Date.UTC(2026, 8, 21, 12));
const valid = {
  ...PAYMENT_INITIAL_VALUES,
  destino: "prov.alias",
  monto: "100",
  motivoPago: "HON",
  metodoDePago: "2",
};
const check = (overrides) =>
  buildPaymentSchema().isValidSync({ ...valid, ...overrides });

describe("paymentSchema", () => {
  it("accepts a valid immediate payment", () => {
    expect(check({})).toBe(true);
  });

  it("acepta el destino sea alias o CBU/CVU, sin que nadie lo declare", () => {
    expect(check({ destino: "0140999703000000000001" })).toBe(true);
    expect(check({ destino: "prov.alias" })).toBe(true);
    expect(check({ destino: "123" })).toBe(false);
    expect(check({ destino: "a b" })).toBe(false);
  });

  it("el tipo de destino se deduce de lo escrito", () => {
    expect(tipoDeDestino("0140999703000000000001")).toBe("cbu");
    expect(tipoDeDestino("prov.alias")).toBe("alias");
    expect(tipoDeDestino("  0140999703000000000001  ")).toBe("cbu");
  });

  it("requires a positive amount", () => {
    expect(check({ monto: "0" })).toBe(false);
    expect(check({ monto: "" })).toBe(false);
  });

  it("acepta cualquier fecha: la pasada no se envía, no se rechaza", () => {
    expect(check({ fechaProgramada: "2026-09-20" })).toBe(true);
    expect(check({ fechaProgramada: "2026-09-21" })).toBe(true);
    expect(check({ fechaProgramada: "2026-09-30" })).toBe(true);
  });

  it("validates notification emails", () => {
    expect(check({ emails: "a@b.com, c@d.com" })).toBe(true);
    expect(check({ emails: "a@b.com, nope" })).toBe(false);
  });

  it("detects future dates", () => {
    expect(isFutureDate("2026-09-22", today)).toBe(true);
    expect(isFutureDate("2026-09-21", today)).toBe(false);
    expect(isFutureDate("", today)).toBe(false);
  });

  it("usa el día UTC como referencia, no el local (21/09 22:00 ART)", () => {
    const lateNightUtc = new Date(Date.UTC(2026, 8, 22, 1));
    expect(isFutureDate("2026-09-22", lateNightUtc)).toBe(false);
    expect(isFutureDate("2026-09-23", lateNightUtc)).toBe(true);
  });
});
