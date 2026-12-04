export const fechaLarga = (dia) => {
  const [anio, mes, numero] = (dia ?? "").split("-").map(Number);
  if (!anio || !mes || !numero) return "";
  const fecha = new Date(anio, mes - 1, numero);
  if (Number.isNaN(fecha.getTime())) return "";
  return fecha.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    ...(anio !== new Date().getFullYear() && { year: "numeric" }),
  });
};

export const agruparPorDia = (movimientos) =>
  movimientos.reduce((dias, movimiento) => {
    const clave = movimiento.dia ?? "";
    const ultimo = dias[dias.length - 1];
    if (ultimo && ultimo.clave === clave) {
      ultimo.items.push(movimiento);
      return dias;
    }
    dias.push({
      clave,
      titulo: fechaLarga(clave) || movimiento.diaTexto || clave,
      items: [movimiento],
    });
    return dias;
  }, []);
