import { useEffect, useState } from "react";
import styled from "styled-components";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Skeleton from "src/components/common/Skeleton";
import { InfoMessage } from "src/components/common/InfoMessage";
import { Button } from "src/components/Button";
import { fetchMyAccounts } from "../store/accountActions";
import { selectAccount, selectSelectedAccount } from "../store/accountSlice";
import WalletCard from "../components/WalletCard";
import ActivateCvuCard from "../components/ActivateCvuCard";
import AccountSelector from "../components/AccountSelector";
import AccountDetailsFlow from "../components/AccountDetailsFlow";
import PaymentModal from "src/features/payments/components/PaymentModal/PaymentModal";
import { fetchMovements } from "src/features/payments/store/paymentsActions";
import { selectSplitMovements } from "src/features/payments/store/paymentsSlice";
import UltimosMovimientos from "../components/UltimosMovimientos";

const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, selectedId, status, error, errorForbidden } = useSelector(
    (state) => state.account
  );
  const account = useSelector(selectSelectedAccount);
  const { history } = useSelector(selectSplitMovements);
  const movimientosStatus = useSelector((state) => state.payments.status);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchMyAccounts());
  }, [dispatch]);

  useEffect(() => {
    if (account?.id) dispatch(fetchMovements(account.id));
  }, [dispatch, account?.id]);

  if (status === "idle" || (status === "loading" && !items.length)) {
    return <Skeleton width="100%" height="240px" />;
  }

  if (status === "failed" && errorForbidden) {
    return <InfoMessage variant="warning" message={error} />;
  }

  if (status === "failed") {
    return (
      <Column>
        <InfoMessage variant="danger" message={error} />
        <Button
          tone="brand"
          role="secondary"
          type="button"
          onClick={() => dispatch(fetchMyAccounts())}
        >
          Reintentar
        </Button>
      </Column>
    );
  }

  if (!account) {
    return <ActivateCvuCard onActivate={() => navigate("/alta")} />;
  }

  return (
    <Column>
      {items.length > 1 && (
        <AccountSelector
          accounts={items}
          selectedId={selectedId}
          onChange={(id) => dispatch(selectAccount(id))}
        />
      )}
      <WalletCard
        account={account}
        onShowDetails={() => setDetailsOpen(true)}
        onPay={() => setPayOpen(true)}
        onGoToPayments={() => navigate("/pagos")}
      />
      <UltimosMovimientos
        movimientos={history}
        cargando={
          movimientosStatus === "idle" || movimientosStatus === "loading"
        }
        onVerTodo={() => navigate("/pagos")}
      />
      <AccountDetailsFlow
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        account={account}
      />
      <PaymentModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        account={account}
      />
    </Column>
  );
};

export default Home;
