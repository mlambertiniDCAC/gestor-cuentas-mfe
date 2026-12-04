import { describe, it, expect } from "vitest";
import reducer, { selectHayMasActividad } from "../store/actividadSlice";
import { fetchActividad, fetchComprobante } from "../store/actividadActions";

const fila = (id) => ({ id: String(id), dia: "2026-01-15" });

const pagina = (items, proximoCursor = null) => ({ items, proximoCursor });

const estadoCon = (extra = {}) => ({
  items: [],
  proximoCursor: null,
  status: "idle",
  paginando: false,
  error: null,
  errorForbidden: false,
  cuentaPedida: 11,
  comprobante: { movimientoId: null, datos: null },
  ...extra,
});

describe("actividadSlice", () => {
  it("la primera página reemplaza lo que había", () => {
    const estado = reducer(
      estadoCon({ items: [fila(9)] }),
      fetchActividad.fulfilled(pagina([fila(1)], "c1"), "r", {
        cuentaCvuId: 11,
      })
    );
    expect(estado.items.map((m) => m.id)).toEqual(["1"]);
    expect(estado.proximoCursor).toBe("c1");
    expect(estado.status).toBe("succeeded");
  });

  it("la página siguiente se acumula abajo", () => {
    const estado = reducer(
      estadoCon({ items: [fila(1)], proximoCursor: "c1", paginando: true }),
      fetchActividad.fulfilled(pagina([fila(2)]), "r", {
        cuentaCvuId: 11,
        after: "c1",
      })
    );
    expect(estado.items.map((m) => m.id)).toEqual(["1", "2"]);
    expect(estado.proximoCursor).toBeNull();
    expect(estado.paginando).toBe(false);
  });

  it("cambiar de cuenta no deja la actividad de la anterior en pantalla", () => {
    const estado = reducer(
      estadoCon({ items: [fila(1)], proximoCursor: "c1" }),
      fetchActividad.pending("r", { cuentaCvuId: 12 })
    );
    expect(estado.items).toEqual([]);
    expect(estado.proximoCursor).toBeNull();
    expect(estado.cuentaPedida).toBe(12);
  });

  it("refrescar la misma cuenta deja las filas hasta que llega la respuesta", () => {
    const estado = reducer(
      estadoCon({ items: [fila(1)] }),
      fetchActividad.pending("r", { cuentaCvuId: 11 })
    );
    expect(estado.items).toHaveLength(1);
    expect(estado.status).toBe("loading");
  });

  it("una página que falla corta el cursor en vez de volver a pedirla sin fin", () => {
    const estado = reducer(
      estadoCon({ items: [fila(1)], proximoCursor: "c1", paginando: true }),
      fetchActividad.rejected(
        null,
        "r",
        { cuentaCvuId: 11, after: "c1" },
        "se cayó"
      )
    );
    expect(estado.items).toHaveLength(1);
    expect(estado.status).toBe("idle");
    expect(estado.proximoCursor).toBeNull();
    expect(estado.paginando).toBe(false);
  });

  it("si falla la primera página el error se muestra", () => {
    const estado = reducer(
      estadoCon({ status: "loading" }),
      fetchActividad.rejected(null, "r", { cuentaCvuId: 11 }, "se cayó")
    );
    expect(estado.status).toBe("failed");
    expect(estado.error).toBe("se cayó");
  });

  it("la respuesta de una cuenta vieja no pisa la que se está mirando", () => {
    const estado = reducer(
      estadoCon({ items: [fila(1)], cuentaPedida: 12 }),
      fetchActividad.fulfilled(pagina([fila(99)]), "r", { cuentaCvuId: 11 })
    );
    expect(estado.items.map((m) => m.id)).toEqual(["1"]);
  });

  it("guarda el comprobante del movimiento que se está mirando", () => {
    const datos = { idTransaccion: "1-2-3", numeroOperacion: "202" };
    const estado = reducer(
      estadoCon({ comprobante: { movimientoId: "202", datos: null } }),
      fetchComprobante.fulfilled(datos, "r", { movimientoId: "202" })
    );
    expect(estado.comprobante.datos).toEqual(datos);
  });

  it("el comprobante de otro movimiento no pisa al abierto", () => {
    const estado = reducer(
      estadoCon({ comprobante: { movimientoId: "202", datos: null } }),
      fetchComprobante.fulfilled({ idTransaccion: "9-9-9" }, "r", {
        movimientoId: "198",
      })
    );
    expect(estado.comprobante.datos).toBeNull();
  });

  it("pedir otro comprobante limpia el anterior", () => {
    const estado = reducer(
      estadoCon({
        comprobante: { movimientoId: "202", datos: { idTransaccion: "1-2-3" } },
      }),
      fetchComprobante.pending("r", { movimientoId: "198" })
    );
    expect(estado.comprobante).toEqual({ movimientoId: "198", datos: null });
  });

  it("hay más mientras haya cursor", () => {
    expect(
      selectHayMasActividad({ actividad: estadoCon({ proximoCursor: "c1" }) })
    ).toBe(true);
    expect(selectHayMasActividad({ actividad: estadoCon() })).toBe(false);
  });
});
