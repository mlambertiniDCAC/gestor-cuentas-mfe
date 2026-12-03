import { irA } from "src/lib/navegar";

const HOST_DE_4I = /(^|\.)4i4id\.com$/i;

export const esUrlDe4i = (url) => {
  try {
    return HOST_DE_4I.test(new URL(url).hostname);
  } catch {
    return false;
  }
};

export const irAValidacion = (url) => {
  if (!esUrlDe4i(url)) return false;
  irA(url);
  return true;
};

export const PARAM_RETORNO = {
  RESULTADO: "resultado",
  GRUPO: "grupo",
  STEP: "identidad_step",
};

export const RESULTADO = {
  EXITO: "success",
  EN_REVISION: "review_needed",
};

export const vuelveDeValidacion = (search) =>
  new URLSearchParams(search ?? "").has(PARAM_RETORNO.RESULTADO);

const EN_REVISION = {
  titulo: "Validación en revisión",
  mensaje:
    "Tu validación de identidad quedó en revisión. Te vamos a avisar cuando esté resuelta.",
};

const ERROR_POR_DEFECTO = {
  titulo: "No pudimos validar tu identidad",
  mensaje: "La validación no se completó. Volvé a intentarlo.",
};

const ERROR_POR_GRUPO = {
  SALIDA_USUARIO: {
    titulo: "Validación cancelada",
    mensaje:
      "Interrumpiste el proceso de validación. Podés volver a intentarlo cuando quieras.",
  },
  PERMISO_CAMARA: {
    titulo: "Permisos de cámara",
    mensaje:
      "Necesitamos acceso a la cámara para completar la validación. Habilitalo en tu navegador y volvé a intentar.",
  },
  DISPOSITIVO_NO_COMPATIBLE: {
    titulo: "Dispositivo no compatible",
    mensaje:
      "Tu dispositivo no cumple con los requisitos necesarios para realizar la validación. Probá desde otro dispositivo.",
  },
  DISPOSITIVO_BLOQUEADO: {
    titulo: "Dispositivo bloqueado",
    mensaje:
      "Superaste la cantidad de intentos permitidos desde este dispositivo. Esperá un momento o probá desde otro dispositivo.",
  },
  CANT_MAX_INTENTOS: {
    titulo: "Máximo de intentos alcanzado",
    mensaje:
      "Superaste la cantidad máxima de intentos permitidos. Volvé a intentar más tarde.",
  },
  SESION_VENCIDA: {
    titulo: "Sesión vencida",
    mensaje:
      "La sesión de validación expiró. Volvé a iniciar el proceso para continuar.",
  },
  DOCUMENTO_NO_VALIDO: {
    titulo: "Documento no válido",
    mensaje:
      "No pudimos validar tu documento. Revisá que esté vigente y que se vea claramente.",
  },
  ERROR_SISTEMA: {
    titulo: "Error del sistema",
    mensaje:
      "Ocurrió un error inesperado durante la validación. Intentá nuevamente más tarde.",
  },
};

export const retornoDe = (search) => {
  const params = new URLSearchParams(search ?? "");
  const resultado = params.get(PARAM_RETORNO.RESULTADO);
  if (!resultado || resultado === RESULTADO.EXITO) return null;
  if (resultado === RESULTADO.EN_REVISION)
    return { ...EN_REVISION, reintentable: false };
  const grupo = params.get(PARAM_RETORNO.GRUPO);
  return {
    ...(ERROR_POR_GRUPO[grupo] ?? ERROR_POR_DEFECTO),
    reintentable: true,
  };
};
