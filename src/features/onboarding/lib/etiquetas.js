const ETIQUETA_CAMPO = {
  condicion_legal: "¿Quién es el titular?",
  ocupacion: "Ocupación",
  sujeto_obligado: "Soy sujeto obligado ante la UIF",
  persona_expuesta_politicamente: "Soy una persona expuesta políticamente",
  tipo_societario: "Tipo societario",
  terminos_condiciones_aceptado: "Acepto los términos y condiciones",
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
