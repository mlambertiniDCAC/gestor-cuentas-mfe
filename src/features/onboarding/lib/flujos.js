export const TIPO_FLUJO = "ALTA_CVU";

export const CONDICION_LEGAL = { PF: "PF", PJ: "PJ" };

export const FLUJO_POR_CONDICION = {
  [CONDICION_LEGAL.PF]: "ALTA_CVU_PF",
  [CONDICION_LEGAL.PJ]: "ALTA_CVU_PJ",
};

export const STEP = {
  CERO: "step_0",
  UNO: "step_1",
  DOS: "step_2",
  FINAL: "step_final",
};

const CONFIG_FLUJO_POR_CONDICION = {
  [CONDICION_LEGAL.PF]: "alta_cvu_pf",
  [CONDICION_LEGAL.PJ]: "alta_cvu_pj",
};

const CONFIG_STEP_NUMERO = {
  [STEP.CERO]: 0,
  [STEP.UNO]: 1,
  [STEP.DOS]: 2,
  [STEP.FINAL]: 3,
};

/**
 * Los campos de un paso dependen del flujo y, en el paso 2 de una jurídica,
 * del tipo societario: por eso el pedido y su clave de cache se arman juntos.
 */
export const pedidoDeCampos = (condicionLegal, step, tipoSocietario) => ({
  condicionLegal,
  step,
  tipoSocietario: step === STEP.DOS ? tipoSocietario : undefined,
});

export const claveDeCampos = ({ condicionLegal, step, tipoSocietario }) =>
  [condicionLegal ?? "base", step, tipoSocietario].filter(Boolean).join(":");

export const configDe = (condicionLegal, step) => ({
  flujo: CONFIG_FLUJO_POR_CONDICION[condicionLegal] ?? "alta_cvu",
  step: CONFIG_STEP_NUMERO[step],
});

export const pasosDe = () => [STEP.CERO, STEP.UNO, STEP.DOS, STEP.FINAL];

export const siguientePaso = (condicionLegal, completados) =>
  pasosDe(condicionLegal).find((paso) => !completados.includes(paso)) ?? null;

export const pasoSiguienteDe = (condicionLegal, paso) => {
  const pasos = pasosDe(condicionLegal);
  const indice = pasos.indexOf(paso);
  if (indice < 0 || indice === pasos.length - 1) return null;
  return pasos[indice + 1];
};

/**
 * Cabecera de cada paso: el título y la bajada de la card, y la etiqueta corta
 * del Timeline. Los pasos 1 y 2 cambian según la condición legal.
 */
const CABECERA = {
  [STEP.CERO]: {
    titulo: "Condición legal del titular",
    bajada: "Indicá quién va a ser el titular de la cuenta",
    etiqueta: "Condición legal",
  },
  [STEP.FINAL]: {
    titulo: "Términos y condiciones",
    bajada: "Leé y aceptá los términos para enviar tu alta",
    etiqueta: "Términos y condiciones",
  },
};

const CABECERA_POR_CONDICION = {
  [STEP.UNO]: {
    [CONDICION_LEGAL.PF]: {
      titulo: "Información personal",
      bajada: "Contanos tu ocupación y si te alcanza alguna regulación",
      etiqueta: "Información personal",
    },
    [CONDICION_LEGAL.PJ]: {
      titulo: "Tipo de sociedad",
      bajada: "Seleccioná el tipo de sociedad",
      etiqueta: "Tipo de sociedad",
    },
  },
  [STEP.DOS]: {
    [CONDICION_LEGAL.PF]: {
      titulo: "Validación de identidad",
      bajada:
        "Para seguir con el alta necesitás validar tu identidad con 4i Digital",
      etiqueta: "Validación de identidad",
    },
    [CONDICION_LEGAL.PJ]: {
      titulo: "Documentación de la sociedad",
      bajada: "Subí la documentación que corresponde al tipo de sociedad",
      etiqueta: "Documentación",
    },
  },
};

export const cabeceraDe = (condicionLegal, paso) => {
  const porCondicion = CABECERA_POR_CONDICION[paso];
  if (!porCondicion) return CABECERA[paso];
  return porCondicion[condicionLegal] ?? porCondicion[CONDICION_LEGAL.PF];
};

/** Los pasos tal como los pide el Timeline de dcp: `{ id, label }`. */
export const pasosDelTimeline = (condicionLegal) =>
  pasosDe(condicionLegal).map((paso, indice) => ({
    id: indice,
    label: cabeceraDe(condicionLegal, paso).etiqueta,
  }));
