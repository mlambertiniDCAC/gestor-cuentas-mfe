import { useState } from "react";
import PropTypes from "prop-types";
import styled, { useTheme } from "styled-components";
import { CardSVG, MovimientosSVG, SendSVG } from "src/assets/SVGLibrarie";
import { hasta } from "src/assets/breakpoints";
import { Typography } from "src/components/Typography";
import SaldoBloque from "./SaldoBloque";
import AccionesRapidas from "./AccionesRapidas";

/**
 * Card externa gris con la interna blanca adentro, que es el patrón del
 * `BalanceCard` de dcp-frontend: 8px de gris alrededor, 24 de aire adentro.
 */
const CardExterna = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  padding: 8px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.neutral[50]};
`;

const CardInterna = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  padding: 24px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.neutral[0]};

  ${hasta("mobile")} {
    padding: 20px 16px;
  }
`;

/**
 * La cabecera gris de la card, igual que el `BalanceCardHeader` de
 * dcp-frontend: "SALDO ·" en gris, el nombre de la cuenta en negrita y el
 * acceso a los movimientos a la derecha.
 */
const Cabecera = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  padding: 8px 16px;
`;

const Nombre = styled.div`
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const VerTodo = styled.button`
  flex-shrink: 0;
  padding: 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.lightBlue[500]};
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.lightBlue[600]};
  }
`;

const Divisor = styled.div`
  height: 1px;
  background: ${({ theme }) => theme.colors.neutral[100]};
`;

export const HIDDEN_BALANCE = "$ ********";

const WalletCard = ({ account, onShowDetails, onPay, onGoToPayments }) => {
  const theme = useTheme();
  const [hidden, setHidden] = useState(false);

  const acciones = [
    { id: "pagar", label: "Pagar", Icon: SendSVG, onClick: onPay },
    {
      id: "movimientos",
      label: "Movimientos",
      Icon: MovimientosSVG,
      onClick: onGoToPayments,
    },
    {
      id: "alias-cvu",
      label: "Alias / CVU",
      Icon: CardSVG,
      onClick: onShowDetails,
    },
  ];

  return (
    <CardExterna>
      <Cabecera>
        <Typography
          variant="small"
          color={theme.colors.neutral[500]}
          whiteSpace="nowrap"
        >
          SALDO ·
        </Typography>
        <Nombre>
          <Typography
            variant="small"
            color={theme.colors.neutral[600]}
            fontWeight="bold"
            whiteSpace="nowrap"
          >
            {account.alias || "Mi cuenta CVU"}
          </Typography>
        </Nombre>
        <VerTodo type="button" onClick={onGoToPayments}>
          <Typography variant="small" color="currentColor" fontWeight="bold">
            Ver todos los movimientos
          </Typography>
        </VerTodo>
      </Cabecera>
      <CardInterna>
        <SaldoBloque
          total={account.saldoFormateado}
          disponible={
            account.tieneRetenido ? account.disponibleFormateado : null
          }
          oculto={hidden}
          onAlternar={() => setHidden((prev) => !prev)}
        />
        <Divisor />
        <AccionesRapidas acciones={acciones} />
      </CardInterna>
    </CardExterna>
  );
};

WalletCard.propTypes = {
  account: PropTypes.shape({
    saldoFormateado: PropTypes.string,
    disponibleFormateado: PropTypes.string,
    tieneRetenido: PropTypes.bool,
    alias: PropTypes.string,
  }).isRequired,
  onShowDetails: PropTypes.func.isRequired,
  onPay: PropTypes.func.isRequired,
  onGoToPayments: PropTypes.func.isRequired,
};

export default WalletCard;
