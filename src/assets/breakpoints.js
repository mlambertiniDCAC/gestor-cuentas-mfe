export const bp = {
  mobile: "480px",
  tablet: "768px",
  desktop: "1024px",
};

export const hasta = (nombre) => `@media (max-width: ${bp[nombre]})`;

export const desde = (nombre) => `@media (min-width: ${bp[nombre]})`;

/**
 * Anchos del sidebar, con la misma idea que dcp-frontend
 * (`src/layout/constants.js`): por debajo del corte va colapsado a solo
 * íconos, y de ahí para arriba expandido con las etiquetas.
 */
export const SIDEBAR_EXPANDIDO = 232;
export const SIDEBAR_COLAPSADO = 72;
export const SIDEBAR_COLAPSADO_CHICO = 60;
export const SIDEBAR_EXPANDE_DESDE = bp.desktop;
export const sidebarExpandido = `@media (min-width: ${bp.desktop})`;
