import PropTypes from "prop-types";
import styled, { useTheme } from "styled-components";
import { hasta } from "src/assets/breakpoints";

const Fila = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 16px;
  width: 100%;
`;

const Accion = styled.button`
  display: flex;
  flex: 1 1 0;
  min-width: 120px;
  align-items: center;
  gap: 12px;
  padding: 0;
  border: none;
  background: none;
  text-align: left;
  cursor: pointer;

  &:hover {
    opacity: 0.85;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  ${hasta("tablet")} {
    justify-content: center;
    min-width: 0;
    gap: 0;
  }
`;

const Icono = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 10px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.lightBlue[50]};
`;

const Etiqueta = styled.span`
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.neutral[700]};
  font-size: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;

  ${hasta("tablet")} {
    display: none;
  }
`;

/**
 * Accesos rápidos de la cuenta, con la forma del
 * `BalanceCardQuickActions` de dcp-frontend: cuadrado de 40px con radio 8
 * en lightBlue[50], y la etiqueta al lado que desaparece en pantallas
 * angostas (el aria-label queda igual).
 */
const AccionesRapidas = ({ acciones }) => {
  const theme = useTheme();

  return (
    <Fila>
      {acciones.map(({ id, label, Icon, onClick, disabled }) => (
        <Accion
          key={id}
          type="button"
          onClick={onClick}
          disabled={disabled}
          aria-label={label}
          title={label}
        >
          <Icono>
            <Icon width="20" height="20" fill={theme.colors.lightBlue[500]} />
          </Icono>
          <Etiqueta>{label}</Etiqueta>
        </Accion>
      ))}
    </Fila>
  );
};

AccionesRapidas.propTypes = {
  acciones: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      Icon: PropTypes.elementType.isRequired,
      onClick: PropTypes.func,
      disabled: PropTypes.bool,
    })
  ).isRequired,
};

export default AccionesRapidas;
