import { useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import {
  crudoDeMonto,
  partirMonto,
  textoDeMonto,
  textoDesdeCrudo,
} from "src/lib/montos";

const Caja = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 18px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.neutral[200]};
  background: ${({ theme }) => theme.colors.neutral[50]};

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.lightBlue[500]};
    background: ${({ theme }) => theme.colors.neutral[0]};
  }
`;

const Signo = styled.span`
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 28px;
  font-weight: 300;
`;

const Entrada = styled.input`
  && {
    width: 100%;
    height: 72px;
    padding: 0;
    border: 0;
    background: transparent;
    font-family: inherit;
    font-size: 32px;
    font-weight: 700;
    letter-spacing: -1px;
    color: ${({ theme }) => theme.colors.neutral[700]};
  }

  &&:focus {
    outline: none;
    border: 0;
  }
`;

const CampoMonto = ({ valor, onCambiar, etiqueta }) => {
  const [texto, setTexto] = useState(() => textoDesdeCrudo(valor));

  const alEscribir = (evento) => {
    const partes = partirMonto(evento.target.value);
    setTexto(textoDeMonto(partes));
    onCambiar(crudoDeMonto(partes));
  };

  return (
    <Caja>
      <Signo>$</Signo>
      <Entrada
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0,00"
        aria-label={etiqueta}
        value={texto}
        onChange={alEscribir}
      />
    </Caja>
  );
};

CampoMonto.propTypes = {
  valor: PropTypes.string,
  onCambiar: PropTypes.func.isRequired,
  etiqueta: PropTypes.string.isRequired,
};

export default CampoMonto;
