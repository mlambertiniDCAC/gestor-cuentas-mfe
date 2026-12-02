const ETIQUETA_CAMPO = {
  condicion_legal: "El titular es:",
  ocupacion: "Elegí tu ocupación",
  sujeto_obligado: "Soy sujeto obligado ante la UIF",
  persona_expuesta_politicamente: "Soy una persona expuesta políticamente",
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
