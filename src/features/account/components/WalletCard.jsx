import { useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import { CardSVG, MovimientosSVG, SendSVG } from "src/assets/SVGLibrarie";
import { hasta } from "src/assets/breakpoints";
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

const Divisor = styled.div`
  height: 1px;
  background: ${({ theme }) => theme.colors.neutral[100]};
`;

export const HIDDEN_BALANCE = "$ ********";

const WalletCard = ({ account, onShowDetails, onPay, onGoToPayments }) => {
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
      <CardInterna>
        <SaldoBloque
          disponible={account.disponibleFormateado}
          enCuenta={account.saldoFormateado}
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
  }).isRequired,
  onShowDetails: PropTypes.func.isRequired,
  onPay: PropTypes.func.isRequired,
  onGoToPayments: PropTypes.func.isRequired,
};

export default WalletCard;
