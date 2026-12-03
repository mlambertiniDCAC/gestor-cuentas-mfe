import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import { format, parseISO, startOfDay } from "date-fns";
import { CalendarSVG } from "src/assets/SVGLibrarie";
import { nombreDelDia } from "src/lib/fechas";
import Calendario from "./Calendario";

const Caja = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Disparador = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  height: 48px;
  padding: 0 14px;
  border: 1px solid
    ${({ $abierto, theme }) =>
      $abierto ? theme.colors.lightBlue[500] : theme.colors.neutral[200]};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.neutral[0]};
  color: ${({ theme }) => theme.colors.neutral[700]};
  font-family: inherit;
  font-size: 15px;
  text-align: left;
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.lightBlue[400]};
  }

  svg {
    flex-shrink: 0;
  }
`;

const Texto = styled.span`
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  &::first-letter {
    text-transform: uppercase;
  }
`;

/**
 * El calendario se despliega dentro del formulario y empuja lo de abajo, no
 * flota: el Modal recorta con overflow hidden y un popover quedaría cortado.
 */
const Desplegado = styled.div`
  padding-top: 6px;
`;

const CampoFecha = ({ valor, onCambiar, desde, hasta, etiqueta }) => {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef(null);
  const fecha = valor ? startOfDay(parseISO(valor)) : startOfDay(new Date());

  useEffect(() => {
    if (!abierto) return undefined;
    const alClicar = (evento) => {
      if (!caja.current?.contains(evento.target)) setAbierto(false);
    };
    const alTeclear = (evento) => {
      if (evento.key === "Escape") setAbierto(false);
    };
    document.addEventListener("mousedown", alClicar);
    document.addEventListener("keydown", alTeclear);
    return () => {
      document.removeEventListener("mousedown", alClicar);
      document.removeEventListener("keydown", alTeclear);
    };
  }, [abierto]);

  return (
    <Caja ref={caja}>
      <Disparador
        type="button"
        aria-label={etiqueta}
        aria-expanded={abierto}
        $abierto={abierto}
        onClick={() => setAbierto((previo) => !previo)}
      >
        <CalendarSVG width="18" height="18" />
        <Texto>{nombreDelDia(fecha)}</Texto>
      </Disparador>
      {abierto && (
        <Desplegado>
          <Calendario
            valor={fecha}
            desde={desde}
            hasta={hasta}
            onElegir={(dia) => {
              onCambiar(format(dia, "yyyy-MM-dd"));
              setAbierto(false);
            }}
          />
        </Desplegado>
      )}
    </Caja>
  );
};

CampoFecha.propTypes = {
  valor: PropTypes.string,
  onCambiar: PropTypes.func.isRequired,
  desde: PropTypes.instanceOf(Date),
  hasta: PropTypes.instanceOf(Date),
  etiqueta: PropTypes.string.isRequired,
};

export default CampoFecha;
