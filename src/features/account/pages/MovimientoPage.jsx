import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";
import Skeleton from "src/components/common/Skeleton";
import VolverLink from "src/components/VolverLink";
import { InfoMessage } from "src/components/common/InfoMessage";
import DetalleMovimiento from "../components/DetalleMovimiento";
import { fetchMyAccounts } from "../store/accountActions";
import { selectSelectedAccount } from "../store/accountSlice";
import { fetchActividad, fetchComprobante } from "../store/actividadActions";

const Centro = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
`;

const VOLVER = "Volver al Inicio";

const MovimientoPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const account = useSelector(selectSelectedAccount);
  const cuentasStatus = useSelector((state) => state.account.status);
  const { items, status, comprobante } = useSelector(
    (state) => state.actividad
  );
  const movimiento = items.find((fila) => fila.id === id);

  useEffect(() => {
    if (cuentasStatus === "idle") dispatch(fetchMyAccounts());
  }, [dispatch, cuentasStatus]);

  useEffect(() => {
    if (!movimiento && account?.id && status === "idle") {
      dispatch(fetchActividad({ cuentaCvuId: account.id }));
    }
  }, [dispatch, movimiento, account?.id, status]);

  useEffect(() => {
    if (movimiento?.ejecutado && comprobante.movimientoId !== id) {
      dispatch(fetchComprobante({ movimientoId: id }));
    }
  }, [dispatch, id, movimiento?.ejecutado, comprobante.movimientoId]);

  const volver = () => navigate("/");

  const buscando =
    cuentasStatus === "idle" ||
    cuentasStatus === "loading" ||
    (Boolean(account) && (status === "idle" || status === "loading"));

  if (!movimiento && buscando) {
    return (
      <Centro>
        <Skeleton width="100%" height="420px" />
      </Centro>
    );
  }

  if (!movimiento) {
    return (
      <Centro>
        <VolverLink onClick={volver}>{VOLVER}</VolverLink>
        <InfoMessage
          variant="warning"
          message="No encontramos ese movimiento en tu actividad."
        />
      </Centro>
    );
  }

  return (
    <DetalleMovimiento
      movimiento={movimiento}
      comprobante={comprobante.movimientoId === id ? comprobante.datos : null}
      onVolver={volver}
      textoVolver={VOLVER}
    />
  );
};

export default MovimientoPage;
