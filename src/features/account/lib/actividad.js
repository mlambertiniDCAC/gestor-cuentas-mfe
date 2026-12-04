export const fechaLarga = (iso) => {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  const anioActual = new Date().getFullYear();
  return fecha.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    ...(fecha.getFullYear() !== anioActual && { year: "numeric" }),
  });
};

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
