import PropTypes from "prop-types";
import styled, { useTheme } from "styled-components";
import { EyeClosed, EyeOpen, WalletSVG } from "src/assets/SVGLibrarie";
import { hasta } from "src/assets/breakpoints";
import Block from "src/components/Block";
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

const Secundario = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
`;

const Etiqueta = styled.span`
  color: ${({ theme }) => theme.colors.neutral[500]};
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

const SaldoBloque = ({ disponible, enCuenta, oculto, onAlternar }) => {
  const theme = useTheme();
  const Icono = oculto ? EyeClosed : EyeOpen;

  return (
    <Block
      title="Saldo disponible"
      variant="primary"
      icon={
        <WalletSVG width="28" height="28" fill={theme.colors.neutral[600]} />
      }
    >
      <Fila>
        <GrupoTotal>
          <Total>
            <Importe monto={disponible} oculto={oculto} />
          </Total>
          <Ojo
            type="button"
            onClick={onAlternar}
            aria-label={oculto ? "Mostrar saldo" : "Ocultar saldo"}
          >
            <Icono width="20" height="20" />
          </Ojo>
        </GrupoTotal>
        {enCuenta != null && (
          <Secundario>
            <Etiqueta>En cuenta</Etiqueta>
            <Valor>
              <Importe monto={enCuenta} oculto={oculto} />
            </Valor>
          </Secundario>
        )}
      </Fila>
    </Block>
  );
};

SaldoBloque.propTypes = {
  disponible: PropTypes.string,
  enCuenta: PropTypes.string,
  oculto: PropTypes.bool.isRequired,
  onAlternar: PropTypes.func.isRequired,
};

export default SaldoBloque;
