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

export const configDe = (condicionLegal, step) => ({
  flujo: CONFIG_FLUJO_POR_CONDICION[condicionLegal] ?? "alta_cvu",
  step: CONFIG_STEP_NUMERO[step],
});

export const pasosDe = (condicionLegal) =>
  condicionLegal === CONDICION_LEGAL.PJ
    ? [STEP.CERO, STEP.UNO, STEP.DOS, STEP.FINAL]
    : [STEP.CERO, STEP.UNO, STEP.FINAL];

export const siguientePaso = (condicionLegal, completados) =>
  pasosDe(condicionLegal).find((paso) => !completados.includes(paso)) ?? null;

export const TITULO_PASO = {
  [STEP.CERO]: "¿Quién va a ser el titular de la cuenta?",
  [STEP.UNO]: "Contanos un poco más",
  [STEP.DOS]: "Documentación de la sociedad",
  [STEP.FINAL]: "Términos y condiciones",
};
