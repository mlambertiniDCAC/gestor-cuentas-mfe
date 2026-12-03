import { format, isSameDay, isTomorrow } from "date-fns";
import { es } from "date-fns/locale";

/** "Hoy" y "Mañana" se nombran; de ahí en más va la fecha escrita. */
export const nombreDelDia = (fecha) => {
  if (isSameDay(fecha, new Date())) return "Hoy";
  if (isTomorrow(fecha)) return "Mañana";
  return format(fecha, "EEEE d 'de' MMMM", { locale: es });
};
