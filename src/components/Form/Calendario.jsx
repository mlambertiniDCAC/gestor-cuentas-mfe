import { useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { es } from "date-fns/locale";
import { ArrowLeftSVG, ArrowRightSVG } from "src/assets/SVGLibrarie";

const Caja = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  min-width: 252px;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.neutral[150]};
  background: ${({ theme }) => theme.colors.neutral[0]};
`;

const Cabecera = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const Mes = styled.span`
  color: ${({ theme }) => theme.colors.neutral[700]};
  font-size: 15px;
  font-weight: 700;

  &::first-letter {
    text-transform: uppercase;
  }
`;

const Flecha = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.colors.neutral[200]};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.neutral[0]};
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.neutral[50]};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const Semana = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
`;

const Dia = styled.span`
  padding: 4px 0;
  color: ${({ theme }) => theme.colors.neutral[400]};
  font-size: 11px;
  font-weight: 700;
  text-align: center;
  text-transform: uppercase;
`;

const Celda = styled.button`
  height: 34px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  font-family: inherit;
  font-size: 14px;
  cursor: pointer;
  background: ${({ $elegido, theme }) =>
    $elegido ? theme.colors.lightBlue[500] : "transparent"};
  color: ${({ $elegido, $delMes, theme }) => {
    if ($elegido) return theme.colors.neutral[0];
    return $delMes ? theme.colors.neutral[700] : theme.colors.neutral[300];
  }};
  font-weight: ${({ $hoy, $elegido }) => ($hoy || $elegido ? "700" : "400")};
  box-shadow: ${({ $hoy, $elegido, theme }) =>
    $hoy && !$elegido
      ? `inset 0 0 0 1px ${theme.colors.lightBlue[300]}`
      : "none"};

  &:hover:not(:disabled) {
    background: ${({ $elegido, theme }) =>
      $elegido ? theme.colors.lightBlue[600] : theme.colors.lightBlue[50]};
  }

  &:disabled {
    color: ${({ theme }) => theme.colors.neutral[200]};
    cursor: not-allowed;
  }
`;

const DIAS = ["lu", "ma", "mi", "ju", "vi", "sá", "do"];

const Calendario = ({ valor, onElegir, desde, hasta }) => {
  const elegido = valor ? startOfDay(valor) : null;
  const [mes, setMes] = useState(() => startOfMonth(elegido ?? new Date()));

  const celdas = eachDayOfInterval({
    start: startOfWeek(startOfMonth(mes), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(mes), { weekStartsOn: 1 }),
  });

  const fueraDeRango = (dia) =>
    (desde && isBefore(dia, startOfDay(desde))) ||
    (hasta && isAfter(dia, startOfDay(hasta)));

  const mesAnterior = addMonths(mes, -1);
  const sinAnterior = Boolean(
    desde && isBefore(endOfMonth(mesAnterior), desde)
  );
  const mesSiguiente = addMonths(mes, 1);
  const sinSiguiente = Boolean(
    hasta && isAfter(startOfMonth(mesSiguiente), hasta)
  );

  return (
    <Caja>
      <Cabecera>
        <Flecha
          type="button"
          aria-label="Mes anterior"
          disabled={sinAnterior}
          onClick={() => setMes(mesAnterior)}
        >
          <ArrowLeftSVG width="12" height="12" />
        </Flecha>
        <Mes>{format(mes, "MMMM yyyy", { locale: es })}</Mes>
        <Flecha
          type="button"
          aria-label="Mes siguiente"
          disabled={sinSiguiente}
          onClick={() => setMes(mesSiguiente)}
        >
          <ArrowRightSVG width="12" height="12" />
        </Flecha>
      </Cabecera>
      <Semana aria-hidden="true">
        {DIAS.map((dia) => (
          <Dia key={dia}>{dia}</Dia>
        ))}
      </Semana>
      <Semana role="grid">
        {celdas.map((dia) => (
          <Celda
            key={dia.toISOString()}
            type="button"
            disabled={fueraDeRango(dia)}
            $delMes={isSameMonth(dia, mes)}
            $hoy={isSameDay(dia, new Date())}
            $elegido={Boolean(elegido && isSameDay(dia, elegido))}
            aria-label={format(dia, "d 'de' MMMM 'de' yyyy", { locale: es })}
            onClick={() => onElegir(dia)}
          >
            {format(dia, "d")}
          </Celda>
        ))}
      </Semana>
    </Caja>
  );
};

Calendario.propTypes = {
  valor: PropTypes.instanceOf(Date),
  onElegir: PropTypes.func.isRequired,
  desde: PropTypes.instanceOf(Date),
  hasta: PropTypes.instanceOf(Date),
};

export default Calendario;
