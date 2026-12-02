export const ETIQUETA_CAMPO = {
  condicion_legal: "¿Quién es el titular?",
  ocupacion: "Ocupación",
  sujeto_obligado: "Soy sujeto obligado ante la UIF",
  persona_expuesta_politicamente: "Soy una persona expuesta políticamente",
  tipo_societario: "Tipo societario",
  terminos_condiciones_aceptado: "Acepto los términos y condiciones",
};

export const etiquetaDe = (nombre) =>
  ETIQUETA_CAMPO[nombre] ?? nombre.replace(/_/g, " ");
