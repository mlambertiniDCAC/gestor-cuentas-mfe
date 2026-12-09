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

export const OCUPACION_CAMPO = "ocupacion";
export const OCUPACION_OTRO_CAMPO = "ocupacion_otro";
export const OCUPACION_OTRA = "Otro";

export const pideLaOtraOcupacion = (valores = {}) =>
  valores[OCUPACION_CAMPO] === OCUPACION_OTRA;

const sinValor = (valor) =>
  valor === undefined || valor === null || valor === "";

export const camposSinCompletar = (campos = {}, valores = {}) =>
  Object.keys(campos).filter((nombre) => {
    if (nombre === OCUPACION_OTRO_CAMPO && !pideLaOtraOcupacion(valores))
      return false;
    return sinValor(valores[nombre]);
  });

export const TERMINOS_CAMPO = "terminos_condiciones_aceptado";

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

export const opcionesEnCards = (campo, opciones = []) => {
  const detalle = DETALLE_POR_CAMPO[campo] ?? {};
  return opciones.map((opcion) => ({ ...opcion, ...detalle[opcion.value] }));
};

export const OPCIONES_SI_NO = [
  { value: true, label: "Sí" },
  { value: false, label: "No" },
];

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

export const necesitaConfirmacion = (campo, valor) =>
  valor === true && Boolean(CONFIRMACION_DE_REGULACION[campo]);
