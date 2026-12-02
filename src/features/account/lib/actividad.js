const FORMATO_DIA = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
});

export const fechaLarga = (iso) => {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  return FORMATO_DIA.format(fecha);
};

/**
 * Agrupa los movimientos en días consecutivos, como el "Mi Actividad" de
 * dcp-frontend, que pone la fecha una vez y debajo las filas de ese día.
 */
export const agruparPorDia = (movimientos) =>
  movimientos.reduce((dias, movimiento) => {
    const clave = movimiento.fechaTexto ?? "";
    const ultimo = dias[dias.length - 1];
    if (ultimo && ultimo.clave === clave) {
      ultimo.items.push(movimiento);
      return dias;
    }
    dias.push({
      clave,
      titulo: fechaLarga(movimiento.fechaCreacion) || clave,
      items: [movimiento],
    });
    return dias;
  }, []);
