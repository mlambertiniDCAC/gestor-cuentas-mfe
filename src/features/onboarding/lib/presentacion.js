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

const sinValor = (valor) =>
  valor === undefined || valor === null || valor === "";

export const camposSinCompletar = (campos = {}, valores = {}) =>
  Object.keys(campos).filter(
    (nombre) =>
      !CAMPOS_DE_REGULACION.includes(nombre) && sinValor(valores[nombre])
  );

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

export const REGULACION = {
  SUJETO_OBLIGADO: "sujeto_obligado",
  EXPUESTA_POLITICAMENTE: "persona_expuesta_politicamente",
  NINGUNA: "ninguna",
};

export const OPCIONES_DE_REGULACION = [
  {
    value: REGULACION.SUJETO_OBLIGADO,
    label: "Sujeto obligado",
    description:
      "Persona que debe informar operaciones sospechosas de lavado de activos o financiamiento del terrorismo.",
  },
  {
    value: REGULACION.EXPUESTA_POLITICAMENTE,
    label: "Persona Expuesta Políticamente",
    description:
      "Tiene o tuvo un cargo jerárquico dentro del gobierno o es familiar de un funcionario público.",
  },
  {
    value: REGULACION.NINGUNA,
    label: "Ninguna de las dos anteriores",
  },
];

export const CONFIRMACION_DE_REGULACION = {
  [REGULACION.SUJETO_OBLIGADO]:
    "¿Sos una persona que debe informar operaciones sospechosas de lavado de activos o financiamiento del terrorismo?",
  [REGULACION.EXPUESTA_POLITICAMENTE]:
    "¿Tenés o tuviste un cargo en el gobierno o sos familiar de alguien que desarrolla funciones públicas?",
};

export const regulacionesAValores = (regulaciones = []) => ({
  [CAMPO_REGULACION.SUJETO_OBLIGADO]: regulaciones.includes(
    REGULACION.SUJETO_OBLIGADO
  ),
  [CAMPO_REGULACION.EXPUESTA_POLITICAMENTE]: regulaciones.includes(
    REGULACION.EXPUESTA_POLITICAMENTE
  ),
});

/**
 * Los dos en false son "ninguna"; sin nada guardado, no hay selección todavía.
 */
export const valoresARegulaciones = (valores = {}) => {
  const hayGuardado =
    valores[CAMPO_REGULACION.SUJETO_OBLIGADO] !== undefined ||
    valores[CAMPO_REGULACION.EXPUESTA_POLITICAMENTE] !== undefined;
  if (!hayGuardado) return [];

  const elegidas = CAMPOS_DE_REGULACION.filter((campo) => valores[campo]);
  return elegidas.length ? elegidas : [REGULACION.NINGUNA];
};

/** "Ninguna" es excluyente; las otras dos conviven. */
export const alternarRegulacion = (actuales, siguientes) => {
  const agregada = siguientes.find((valor) => !actuales.includes(valor));
  const quitada = actuales.find((valor) => !siguientes.includes(valor));
  const cambiada = agregada ?? quitada;

  if (!cambiada) return siguientes;

  if (cambiada === REGULACION.NINGUNA) {
    return actuales.includes(REGULACION.NINGUNA) ? [] : [REGULACION.NINGUNA];
  }

  return siguientes.filter((valor) => valor !== REGULACION.NINGUNA);
};

/** La que se acaba de marcar y necesita confirmación, o null. */
export const regulacionAConfirmar = (actuales = [], siguientes = []) => {
  const agregada = siguientes.find((valor) => !actuales.includes(valor));
  return agregada && CONFIRMACION_DE_REGULACION[agregada] ? agregada : null;
};
