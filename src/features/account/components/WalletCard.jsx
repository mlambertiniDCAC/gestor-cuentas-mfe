import { useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import { CardSVG, MovimientosSVG, SendSVG } from "src/assets/SVGLibrarie";
import { hasta } from "src/assets/breakpoints";
import SaldoBloque from "./SaldoBloque";
import AccionesRapidas from "./AccionesRapidas";

const Card = styled.section`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.neutral[0]};
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  border: 1px solid ${({ theme }) => theme.colors.neutral[100]};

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
    <Card>
      <SaldoBloque
        disponible={account.disponibleFormateado}
        enCuenta={account.saldoFormateado}
        oculto={hidden}
        onAlternar={() => setHidden((prev) => !prev)}
      />
      <Divisor />
      <AccionesRapidas acciones={acciones} />
    </Card>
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
