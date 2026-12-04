import { STATUS_LABEL, STATUS_TONE } from "src/features/payments/lib/constants";

const TIPO_INGRESO = "ingreso";

const ESTADOS_SIN_EFECTO = ["RECHAZADO", "CANCELADO", "FALLIDO", "FAILED"];

const MOVIMIENTO_EJECUTADO = "REALIZADO";

const TRANSACCION_EJECUTADA = "COMPLETED";

export const estadoCrudo = (raw) =>
  raw.estadoTransaccion ?? raw.estadoMovimiento ?? null;

export const adaptActividad = (raw) => {
  const crudo = estadoCrudo(raw);
  return {
    id: String(raw.id),
    cursor: raw.cursor ?? null,
    dia: raw.fechaRaw ?? "",
    diaTexto: raw.fecha ?? "",
    contraparte: raw.cuentaDestinoAlias || raw.cuentaDestinoCvu || "",
    concepto:
      raw.conceptoRef ||
      raw.detalle ||
      raw.metodoPagoTextCorto ||
      raw.metodoPagoText ||
      "",
    conceptoEscrito: raw.conceptoRef || raw.detalle || "",
    montoFormateado: raw.montoFormateado ?? "",
    esCredito: raw.type === TIPO_INGRESO,
    estado: STATUS_LABEL[crudo] ?? null,
    tono: STATUS_TONE[crudo] ?? null,
    sinEfecto: ESTADOS_SIN_EFECTO.includes(crudo),
    ejecutado:
      raw.estadoMovimiento === MOVIMIENTO_EJECUTADO &&
      raw.estadoTransaccion === TRANSACCION_EJECUTADA,
    metodoPago: raw.metodoPagoText ?? "",
    motivo: raw.motivo ?? "",
    fechaCreado: raw.fechaCreado ?? "",
    fechaAutorizado: raw.fechaAutorizado ?? "",
    fechaEjecucion: raw.fechaProgramadaEjecucion ?? "",
    desglose: {
      transferido: raw.detalleMovimiento?.monto_transaccion ?? "",
      impuestos: raw.detalleMovimiento?.impuestos ?? "",
      total: raw.detalleMovimiento?.movimiento ?? "",
    },
  };
};
