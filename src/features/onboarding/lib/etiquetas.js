/*
 * Las dos declaraciones de regulación no están acá: se contestan con Sí o No y
 * su pregunta, con su bajada, vive en `DETALLE_DE_REGULACION` de
 * `presentacion.js`. Un título de sección no alcanzaba para una pregunta.
 */
const ETIQUETA_CAMPO = {
  condicion_legal: "El titular es:",
  estado_civil: "Estado civil",
  ocupacion: "Elegí tu ocupación",
  ocupacion_otro: "Especificá tu ocupación",
  tipo_societario: "La sociedad es:",
  terminos_condiciones_aceptado:
    "Acepto los términos y condiciones de deCampoCréditos",
};

export const etiquetaDe = (nombre) =>
  ETIQUETA_CAMPO[nombre] ?? nombre.replace(/_/g, " ");

/**
 * Los `input_type` que manda el step-config son los mismos nombres que acepta
 * `InputForm`. Lo que no reconocemos cae a texto, que es lo más inofensivo si
 * el back suma un tipo nuevo.
 */
const TIPOS = ["text", "select", "toggle", "switch", "cuit", "date", "number"];

export const tipoDeCampo = (inputType) =>
  TIPOS.includes(inputType) ? inputType : "text";
