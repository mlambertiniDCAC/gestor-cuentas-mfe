import { useEffect } from "react";
import styled from "styled-components";
import { useDispatch, useSelector } from "react-redux";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";
import { InfoMessage } from "src/components/common/InfoMessage";
import { irA } from "src/lib/navegar";
import {
  fetchEstadoIdentidad,
  validarIdentidad,
} from "../store/identidadActions";

const Card = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 420px;
  padding: 24px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.neutral[200]};
  background: ${({ theme }) => theme.colors.neutral[0]};
  text-align: left;
`;

const IdentidadCard = () => {
  const dispatch = useDispatch();
  const { validada, enCurso, status, error, arranqueStatus } = useSelector(
    (state) => state.identidad
  );

  useEffect(() => {
    if (status === "idle") dispatch(fetchEstadoIdentidad());
  }, [dispatch, status]);

  const arrancar = async () => {
    const accion = await dispatch(validarIdentidad());
    const url = accion.payload?.url_4i;
    if (url) irA(url);
  };

  if (validada) {
    return (
      <Card>
        <Typography variant="regular" fontWeight="bold">
          Tu identidad está validada
        </Typography>
        <Typography variant="small">
          Ya podés operar en cuanto tu cuenta esté activa.
        </Typography>
      </Card>
    );
  }

  return (
    <Card>
      <Typography variant="regular" fontWeight="bold">
        Validá tu identidad
      </Typography>
      <Typography variant="small">
        Es un paso con tu documento y una foto. Sin esta validación no vas a
        poder transferir ni autorizar pagos.
      </Typography>
      {enCurso && (
        <InfoMessage
          variant="warning"
          message="Tenés una validación empezada. Si no la terminaste, volvé a empezarla."
        />
      )}
      {error && <InfoMessage variant="danger" message={error} />}
      <Button
        tone="brand"
        role="primary"
        type="button"
        loading={arranqueStatus === "loading"}
        disabled={arranqueStatus === "loading"}
        onClick={arrancar}
      >
        {enCurso ? "Volver a validar mi identidad" : "Validar mi identidad"}
      </Button>
      <Button
        tone="neutral"
        role="secondary"
        type="button"
        onClick={() => dispatch(fetchEstadoIdentidad())}
      >
        Ya la validé, actualizar
      </Button>
    </Card>
  );
};

export default IdentidadCard;
