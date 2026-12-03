import * as Yup from "yup";
import { regexAlias, regexCbuCvu } from "src/lib/regex";
import { DESTINO_TIPO } from "./constants";

/**
 * Dos "hoy" distintos, a propósito:
 *  - `hoyEnTexto` es el día del reloj de la persona, y es el que arranca
 *    elegido en el calendario. Si son las 22 en Argentina, hoy es hoy.
 *  - `diaUtc` es con el que se decide si un pago va programado, porque esa es
 *    la referencia del back. Cambiarlo haría que una fecha que allá es hoy se
 *    mande como programada.
 */
export const hoyEnTexto = (today = new Date()) =>
  new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

const diaUtc = (today) => today.toISOString().slice(0, 10);

/**
 * El tipo de destino no se elige: sale de lo que la persona escribió. Veintidós
 * dígitos son un CBU o un CVU; cualquier otra cosa es un alias.
 */
export const tipoDeDestino = (destino) =>
  regexCbuCvu.test((destino ?? "").trim())
    ? DESTINO_TIPO.CBU
    : DESTINO_TIPO.ALIAS;

export const valoresInicialesDePago = (today = new Date()) => ({
  destino: "",
  monto: "",
  motivoPago: "",
  metodoDePago: "2",
  detalle: "",
  fechaProgramada: hoyEnTexto(today),
  emails: "",
});

export const PAYMENT_INITIAL_VALUES = valoresInicialesDePago();

export const isFutureDate = (value, today = new Date()) =>
  Boolean(value) && value > diaUtc(today);

/** Programado es simplemente que la fecha elegida no sea hoy. */
export const esProgramado = (values, today = new Date()) =>
  isFutureDate(values.fechaProgramada, today);

const emailSchema = Yup.string().email();

export const buildPaymentSchema = () =>
  Yup.object({
    destino: Yup.string()
      .trim()
      .required("Ingresá el alias, CBU o CVU de destino")
      .test(
        "destino",
        "Tiene que ser un alias o un CBU/CVU de 22 dígitos",
        (value) => regexCbuCvu.test(value ?? "") || regexAlias.test(value ?? "")
      ),
    monto: Yup.number()
      .typeError("Ingresá un monto")
      .required("Ingresá un monto")
      .positive("El monto debe ser mayor a 0"),
    motivoPago: Yup.string().required("Elegí un motivo"),
    metodoDePago: Yup.string().oneOf(["1", "2"]).required(),
    detalle: Yup.string().max(100, "Máximo 100 caracteres"),
    fechaProgramada: Yup.string().required("Elegí una fecha"),
    emails: Yup.string().test(
      "emails",
      "Ingresá mails válidos separados por coma",
      (value) =>
        !value ||
        value
          .split(",")
          .map((mail) => mail.trim())
          .filter(Boolean)
          .every((mail) => emailSchema.isValidSync(mail))
    ),
  });
