import { useEffect, useState } from "react";
import styled from "styled-components";
import { hasta } from "src/assets/breakpoints";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Skeleton from "src/components/common/Skeleton";
import { InfoMessage } from "src/components/common/InfoMessage";
import { Button } from "src/components/Button";
import { fetchMyAccounts } from "../store/accountActions";
import { selectSelectedAccount } from "../store/accountSlice";
import WalletCard from "../components/WalletCard";
import ActivateCvuCard from "../components/ActivateCvuCard";
import AccountDetailsFlow from "../components/AccountDetailsFlow";
import PaymentModal from "src/features/payments/components/PaymentModal/PaymentModal";
import { fetchActividad } from "../store/actividadActions";
import MiActividad from "../components/MiActividad";

const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Grilla = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  align-items: start;
  gap: 20px;

  ${hasta("desktop")} {
    grid-template-columns: 1fr;
  }
`;

const Columna = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
`;

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, status, error, errorForbidden } = useSelector(
    (state) => state.account
  );
  const account = useSelector(selectSelectedAccount);
  const actividad = useSelector((state) => state.actividad);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchMyAccounts());
  }, [dispatch]);

  useEffect(() => {
    if (account?.id) dispatch(fetchActividad({ cuentaCvuId: account.id }));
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
    <>
      <Grilla>
        <Columna>
          <WalletCard
            account={account}
            onShowDetails={() => setDetailsOpen(true)}
            onPay={() => setPayOpen(true)}
            onGoToPayments={() => navigate("/pagos")}
          />
        </Columna>
        <Columna>
          <MiActividad
            movimientos={actividad.items}
            cargando={
              actividad.status === "idle" || actividad.status === "loading"
            }
            paginando={actividad.paginando}
            hayMas={Boolean(actividad.proximoCursor)}
            onPaginar={() =>
              dispatch(
                fetchActividad({
                  cuentaCvuId: account.id,
                  after: actividad.proximoCursor,
                })
              )
            }
            error={actividad.error}
            onAbrir={(movimiento) => navigate(`/movimientos/${movimiento.id}`)}
            onVerTodo={() => navigate("/pagos")}
          />
        </Columna>
      </Grilla>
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
    </>
  );
};

export default Home;
