export const COMPLIANCE_ESTADO = {
  SIN_SOLICITUD: "sin_solicitud",
  EN_PROGRESO: "en_progreso",
  EN_REVISION: "en_revision",
  ACEPTADO_SIN_FIRMA: "aceptado_sin_firma",
  ACEPTADO: "aceptado",
  RECHAZADO: "rechazado",
  BLOQUEADO: "bloqueado",
  ELIMINADO: "eliminado",
};

const ESTADOS_QUE_ADMITEN_CARGA = [
  COMPLIANCE_ESTADO.SIN_SOLICITUD,
  COMPLIANCE_ESTADO.EN_PROGRESO,
];

export const puedeOperar = (estado) => estado === COMPLIANCE_ESTADO.ACEPTADO;

export const admiteCarga = (estado) =>
  ESTADOS_QUE_ADMITEN_CARGA.includes(estado);

export const ESTADO_MENSAJE = {
  [COMPLIANCE_ESTADO.SIN_SOLICITUD]:
    "Todavía no empezaste el alta de tu cuenta.",
  [COMPLIANCE_ESTADO.EN_PROGRESO]: "Tu alta está incompleta.",
  [COMPLIANCE_ESTADO.EN_REVISION]:
    "Estamos revisando tu alta. Te avisamos cuando esté aprobada.",
  [COMPLIANCE_ESTADO.ACEPTADO_SIN_FIRMA]:
    "Tu alta fue aprobada y falta la firma del contrato.",
  [COMPLIANCE_ESTADO.ACEPTADO]: "Tu cuenta está activa.",
  [COMPLIANCE_ESTADO.RECHAZADO]:
    "Tu alta fue rechazada. Escribinos para saber cómo seguir.",
  [COMPLIANCE_ESTADO.BLOQUEADO]:
    "Tu cuenta está bloqueada. Escribinos para saber cómo seguir.",
  [COMPLIANCE_ESTADO.ELIMINADO]: "Tu alta fue dada de baja.",
};

export const ESTADO_TITULO = {
  [COMPLIANCE_ESTADO.EN_REVISION]: "Recibimos tu alta",
  [COMPLIANCE_ESTADO.ACEPTADO_SIN_FIRMA]: "Tu alta fue aprobada",
  [COMPLIANCE_ESTADO.ACEPTADO]: "Tu cuenta está activa",
  [COMPLIANCE_ESTADO.RECHAZADO]: "Tu alta fue rechazada",
  [COMPLIANCE_ESTADO.BLOQUEADO]: "Tu cuenta está bloqueada",
  [COMPLIANCE_ESTADO.ELIMINADO]: "Tu alta fue dada de baja",
};

export const tituloDeEstado = (estado) =>
  ESTADO_TITULO[estado] ?? "Tu cuenta todavía está en proceso de alta";

export const mensajeDeEstado = (estado) =>
  ESTADO_MENSAJE[estado] ?? "No pudimos determinar el estado de tu alta.";

export const pickSujetoActivo = (sujetos) => {
  if (!Array.isArray(sujetos) || sujetos.length === 0) return null;
  return (
    sujetos.find(({ estado }) => puedeOperar(estado)) ??
    sujetos.find(({ estado }) => admiteCarga(estado)) ??
    sujetos[0]
  );
};
