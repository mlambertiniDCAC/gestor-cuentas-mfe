export const bp = {
  mobile: "480px",
  tablet: "768px",
  desktop: "1024px",
};

export const hasta = (nombre) => `@media (max-width: ${bp[nombre]})`;
