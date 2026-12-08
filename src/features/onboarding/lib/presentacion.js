/**
 * Cómo se dibuja cada campo del alta. El back manda `input_type` y `options`;
 * dcp-frontend no lo sigue al pie para estos campos y los presenta como cards
 * (`features/activateAccountCvu/components/steps/*`). Acá va esa misma decisión:
 * el back define valor, orden y disponibilidad, y el front, el control y la copy.
 */

export const CONDICION_LEGAL_CAMPO = "condicion_legal";
export const TIPO_SOCIETARIO_CAMPO = "tipo_societario";

export const CAMPO_REGULACION = {
  SUJETO_OBLIGADO: "sujeto_obligado",
  EXPUESTA_POLITICAMENTE: "persona_expuesta_politicamente",
};

export const CAMPOS_DE_REGULACION = Object.values(CAMPO_REGULACION);

export const CAMPOS_EN_CARDS = [CONDICION_LEGAL_CAMPO, TIPO_SOCIETARIO_CAMPO];

/** La ocupación "Otro" abre un texto libre, que es el único campo condicional del paso. */
export const OCUPACION_CAMPO = "ocupacion";
export const OCUPACION_OTRO_CAMPO = "ocupacion_otro";
export const OCUPACION_OTRA = "Otro";

export const pideLaOtraOcupacion = (valores = {}) =>
  valores[OCUPACION_CAMPO] === OCUPACION_OTRA;

const sinValor = (valor) =>
  valor === undefined || valor === null || valor === "";

/**
 * Las regulaciones quedan afuera porque tienen su propia pregunta, y la
 * ocupación libre solo es obligatoria mientras "Otro" esté elegido: si no, el
 * paso no se podría enviar nunca.
 */
export const camposSinCompletar = (campos = {}, valores = {}) =>
  Object.keys(campos).filter((nombre) => {
    if (CAMPOS_DE_REGULACION.includes(nombre)) return false;
    if (nombre === OCUPACION_OTRO_CAMPO && !pideLaOtraOcupacion(valores))
      return false;
    return sinValor(valores[nombre]);
  });

export const TERMINOS_CAMPO = "terminos_condiciones_aceptado";

/** Los que se dibujan solos, sin el título de sección arriba. */
export const CAMPOS_SIN_SECCION = [TERMINOS_CAMPO];

export const TITULO_DE_REGULACIONES =
  "¿Cumplís con alguna de estas regulaciones?";

const DETALLE_CONDICION_LEGAL = {
  PF: {
    label: "Persona Humana",
    description:
      "Particulares, profesionales independientes o trabajadores autónomos.",
  },
  PJ: {
    label: "Persona Jurídica",
    description:
      "Sociedades comerciales (S.A., S.R.L.), organizaciones sin fines de lucro o sociedades de hecho.",
  },
};

const DETALLE_TIPO_SOCIETARIO = {
  SA: { label: "Sociedad Anónima (SA)" },
  SRL: { label: "Sociedad de Responsabilidad Limitada (SRL)" },
  SOCH: { label: "Sociedad de Hecho (SH)" },
  SOH: { label: "Sociedad de Hecho (SH)" },
  SUCESION: { label: "Sucesión" },
};

const DETALLE_POR_CAMPO = {
  [CONDICION_LEGAL_CAMPO]: DETALLE_CONDICION_LEGAL,
  [TIPO_SOCIETARIO_CAMPO]: DETALLE_TIPO_SOCIETARIO,
};

/**
 * Un `value` que el detalle local no conoce se queda con el label del back.
 */
export const opcionesEnCards = (campo, opciones = []) => {
  const detalle = DETALLE_POR_CAMPO[campo] ?? {};
  return opciones.map((opcion) => ({ ...opcion, ...detalle[opcion.value] }));
};

/** Cada declaración se contesta por separado, con Sí o No. */
export const OPCIONES_SI_NO = [
  { value: true, label: "Sí" },
  { value: false, label: "No" },
];

/** El back manda el campo como toggle; la pregunta y su bajada son del front. */
export const DETALLE_DE_REGULACION = {
  [CAMPO_REGULACION.SUJETO_OBLIGADO]: {
    label: "¿Sos sujeto obligado ante la UIF?",
    description:
      "Persona que debe informar operaciones sospechosas de lavado de activos o financiamiento del terrorismo.",
  },
  [CAMPO_REGULACION.EXPUESTA_POLITICAMENTE]: {
    label: "¿Sos una persona expuesta políticamente?",
    description:
      "Tiene o tuvo un cargo jerárquico dentro del gobierno o es familiar de un funcionario público.",
  },
};

export const CONFIRMACION_DE_REGULACION = {
  [CAMPO_REGULACION.SUJETO_OBLIGADO]:
    "¿Sos una persona que debe informar operaciones sospechosas de lavado de activos o financiamiento del terrorismo?",
  [CAMPO_REGULACION.EXPUESTA_POLITICAMENTE]:
    "¿Tenés o tuviste un cargo en el gobierno o sos familiar de alguien que desarrolla funciones públicas?",
};

/**
 * Las declaraciones que el paso pide y todavía no tienen respuesta. Sin
 * contestar no es lo mismo que "No": una declaración de compliance no arranca
 * contestada, y por eso `valoresIniciales` no las siembra.
 */
export const regulacionesSinContestar = (campos = {}, valores = {}) =>
  CAMPOS_DE_REGULACION.filter(
    (campo) => Boolean(campos[campo]) && valores[campo] === undefined
  );

/** Solo el "Sí" se confirma: decir que no es una respuesta como cualquier otra. */
export const necesitaConfirmacion = (campo, valor) =>
  valor === true && Boolean(CONFIRMACION_DE_REGULACION[campo]);
