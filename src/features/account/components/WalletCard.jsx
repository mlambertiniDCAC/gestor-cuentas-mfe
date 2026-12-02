import { useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import { hasta } from "src/assets/breakpoints";
import { Button } from "src/components/Button";
import SaldoBloque from "./SaldoBloque";

const Columna = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;

  ${hasta("mobile")} {
    flex-direction: column;
    align-items: stretch;
  }
`;

export const HIDDEN_BALANCE = "$ ********";

const WalletCard = ({ account, onShowDetails, onPay, onGoToPayments }) => {
  const [hidden, setHidden] = useState(false);

  return (
    <Columna>
      <SaldoBloque
        disponible={account.disponibleFormateado}
        enCuenta={account.saldoFormateado}
        oculto={hidden}
        onAlternar={() => setHidden((prev) => !prev)}
      />
      <Actions>
        <Button tone="brand" role="primary" type="button" onClick={onPay}>
          Pagar
        </Button>
        <Button
          tone="brand"
          role="secondary"
          type="button"
          onClick={onShowDetails}
        >
          Ver datos / Recibir
        </Button>
        <Button
          tone="brand"
          role="secondary"
          type="button"
          onClick={onGoToPayments}
        >
          Ver pagos
        </Button>
      </Actions>
    </Columna>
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
