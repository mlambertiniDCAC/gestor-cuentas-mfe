import PropTypes from "prop-types";
import styled from "styled-components";
import { EyeClosed, EyeOpen } from "src/assets/SVGLibrarie";
import { hasta } from "src/assets/breakpoints";
import PriceWithCents from "src/components/PriceWithCents";

const Fila = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 24px;
  width: 100%;

  ${hasta("tablet")} {
    flex-direction: column;
    gap: 12px;
  }
`;

const GrupoTotal = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 0;
  min-width: 0;
`;

const Total = styled.span`
  color: ${({ theme }) => theme.colors.neutral[700]};
  font-size: 32px;
  font-weight: 700;
  line-height: 40px;
  letter-spacing: -1px;
  white-space: nowrap;

  ${hasta("mobile")} {
    font-size: 26px;
    line-height: 32px;
  }
`;

const Ojo = styled.button`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;

  &:hover {
    opacity: 0.7;
  }
`;

/**
 * La columna secundaria ocupa la mitad derecha de la card, como el
 * `SecondaryGroup` del BalanceCard de dcp-frontend: el total a la izquierda y
 * el detalle enfrentado, no pegado al número.
 */
const Secundario = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  flex: 1 1 0;
  min-width: 0;
`;

const Etiqueta = styled.span`
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 12px;
  font-weight: 400;
`;

const Aclaracion = styled.span`
  color: ${({ theme }) => theme.colors.neutral[400]};
  font-size: 12px;
  font-weight: 400;
`;

const Valor = styled.span`
  color: ${({ theme }) => theme.colors.neutral[700]};
  font-size: 16px;
  font-weight: 700;
  white-space: nowrap;
`;

const OCULTO = "********";

export const Importe = ({ monto, oculto }) => {
  if (oculto) return <>$ {OCULTO}</>;
  const [entero, centavos] = (monto ?? "0,00").toString().split(",");
  return (
    <>
      $ <PriceWithCents price={entero} cents={centavos} />
    </>
  );
};

Importe.propTypes = {
  monto: PropTypes.string,
  oculto: PropTypes.bool,
};

const SaldoBloque = ({ total, disponible, oculto, onAlternar }) => {
  const Icono = oculto ? EyeClosed : EyeOpen;

  return (
    <Fila>
      <GrupoTotal>
        <Total>
          <Importe monto={total} oculto={oculto} />
        </Total>
        <Ojo
          type="button"
          onClick={onAlternar}
          aria-label={oculto ? "Mostrar saldo" : "Ocultar saldo"}
        >
          <Icono width="20" height="20" />
        </Ojo>
      </GrupoTotal>
      {disponible != null && (
        <Secundario>
          <Etiqueta>Disponible</Etiqueta>
          <Valor>
            <Importe monto={disponible} oculto={oculto} />
          </Valor>
          <Aclaracion>
            El resto está comprometido en pagos pendientes
          </Aclaracion>
        </Secundario>
      )}
    </Fila>
  );
};

SaldoBloque.propTypes = {
  total: PropTypes.string,
  disponible: PropTypes.string,
  oculto: PropTypes.bool.isRequired,
  onAlternar: PropTypes.func.isRequired,
};

export default SaldoBloque;
