/**
 * El monto se escribe con la coma decimal y los puntos de mil de acá, pero el
 * formulario guarda siempre el número crudo ("1200000.5"): el schema y el
 * payload no tienen por qué saber cómo se ve.
 */

export const conSeparadores = (entero) =>
  entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** Lo que la persona escribió, partido en lo que importa. */
export const partirMonto = (texto) => {
  const limpio = (texto ?? "").replace(/[^\d,]/g, "");
  const tieneComa = limpio.includes(",");
  const [entero = "", ...resto] = limpio.split(",");
  return {
    entero: entero.replace(/^0+(?=\d)/, ""),
    decimales: resto.join("").slice(0, 2),
    tieneComa,
  };
};

export const textoDeMonto = ({ entero, decimales, tieneComa }) => {
  if (!entero && !tieneComa) return "";
  const miles = conSeparadores(entero || "0");
  return tieneComa ? `${miles},${decimales}` : miles;
};

export const crudoDeMonto = ({ entero, decimales }) => {
  if (!entero && !decimales) return "";
  return `${entero || "0"}.${decimales || "0"}`;
};

/** El camino de vuelta: de lo guardado a lo que se muestra. */
export const textoDesdeCrudo = (crudo) => {
  if (crudo === "" || crudo === null || crudo === undefined) return "";
  const [entero, decimales] = String(crudo).split(".");
  const miles = conSeparadores(entero || "0");
  const limpios = (decimales ?? "").replace(/0+$/, "");
  return limpios ? `${miles},${limpios}` : miles;
};
