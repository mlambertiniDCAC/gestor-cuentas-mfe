import PropTypes from "prop-types";
import styled, { useTheme } from "styled-components";
import { Button } from "src/components/Button";
import { InfoMessage } from "src/components/common/InfoMessage";
import { Typography } from "src/components/Typography";
import { hasta } from "src/assets/breakpoints";

const Cuerpo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 8px 32px 24px;

  ${hasta("mobile")} {
    padding: 8px 20px 20px;
  }
`;

const Destinatario = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
`;

const Inicial = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.lightBlue[50]};
  color: ${({ theme }) => theme.colors.blue[500]};
  font-size: 18px;
  font-weight: 700;
  text-transform: uppercase;
`;

const Quien = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const Detalle = styled.dl`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px 16px;
  margin: 0;
  padding: 20px;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.neutral[50]};

  dd {
    margin: 0;
    text-align: right;
  }
`;

const Linea = styled.div`
  grid-column: 1 / -1;
  height: 1px;
  background: ${({ theme }) => theme.colors.neutral[150]};
`;

const Total = styled.span`
  color: ${({ theme }) => theme.colors.neutral[700]};
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.5px;
  white-space: nowrap;
`;

const Pie = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 32px 24px;
  border-top: 1px solid ${({ theme }) => theme.colors.neutral[100]};

  ${hasta("mobile")} {
    padding: 16px 20px 20px;
  }
`;

const AVISO_INMEDIATO = "Al autorizar, la plata sale de tu cuenta.";
const AVISO_PROGRAMADO = "Al autorizar, queda listo para ejecutarse ese día.";

const PaymentSummary = ({
  destino,
  fechaTexto,
  result,
  error,
  submitting,
  onAuthorize,
  onLeavePending,
}) => {
  const theme = useTheme();

  return (
    <>
      <Cuerpo>
        <Destinatario>
          <Inicial aria-hidden="true">{destino.slice(0, 1)}</Inicial>
          <Quien>
            <Typography variant="tiny" color={theme.colors.neutral[500]}>
              Le pagás a
            </Typography>
            <Typography
              variant="regular"
              fontWeight="bold"
              color={theme.colors.neutral[700]}
            >
              {destino}
            </Typography>
          </Quien>
        </Destinatario>

        <Detalle>
          <dt>
            <Typography variant="small" color={theme.colors.neutral[500]}>
              Cuándo
            </Typography>
          </dt>
          <dd>
            <Typography variant="small" color={theme.colors.neutral[700]}>
              {fechaTexto}
            </Typography>
          </dd>
          <dt>
            <Typography variant="small" color={theme.colors.neutral[500]}>
              Monto a transferir
            </Typography>
          </dt>
          <dd>
            <Typography variant="small" color={theme.colors.neutral[700]}>
              {result.montoTransferenciaTexto}
            </Typography>
          </dd>
          <dt>
            <Typography variant="small" color={theme.colors.neutral[500]}>
              Retención impositiva
            </Typography>
          </dt>
          <dd>
            <Typography variant="small" color={theme.colors.neutral[700]}>
              {result.montoRetencionTexto}
            </Typography>
          </dd>
          <Linea />
          <dt>
            <Typography
              variant="regular"
              fontWeight="bold"
              color={theme.colors.neutral[700]}
            >
              Total a debitar
            </Typography>
          </dt>
          <dd>
            <Total>{result.montoTotalTexto}</Total>
          </dd>
        </Detalle>

        <Typography variant="small" color={theme.colors.neutral[500]}>
          {fechaTexto === "Hoy" ? AVISO_INMEDIATO : AVISO_PROGRAMADO}
        </Typography>

        {error && <InfoMessage variant="danger" message={error} />}
        {error && (
          <InfoMessage
            variant="info"
            message="El pago quedó creado y queda pendiente de autorización. Podés reintentar ahora o autorizarlo más tarde desde Pagos."
          />
        )}
      </Cuerpo>
      <Pie>
        <Button
          tone="neutral"
          role="secondary"
          type="button"
          onClick={onLeavePending}
          disabled={submitting}
        >
          Dejar pendiente
        </Button>
        <Button
          tone="brand"
          role="primary"
          type="button"
          onClick={onAuthorize}
          loading={submitting}
          disabled={submitting}
        >
          Autorizar
        </Button>
      </Pie>
    </>
  );
};

PaymentSummary.propTypes = {
  destino: PropTypes.string.isRequired,
  fechaTexto: PropTypes.string.isRequired,
  result: PropTypes.shape({
    montoTransferenciaTexto: PropTypes.string,
    montoRetencionTexto: PropTypes.string,
    montoTotalTexto: PropTypes.string,
  }).isRequired,
  error: PropTypes.string,
  submitting: PropTypes.bool,
  onAuthorize: PropTypes.func.isRequired,
  onLeavePending: PropTypes.func.isRequired,
};

export default PaymentSummary;
