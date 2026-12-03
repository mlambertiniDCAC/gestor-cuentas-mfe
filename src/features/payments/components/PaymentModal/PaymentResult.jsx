import PropTypes from "prop-types";
import styled, { useTheme } from "styled-components";
import { Button } from "src/components/Button";
import { Typography } from "src/components/Typography";
import { CheckSVG, ClockSVG } from "src/assets/SVGLibrarie";
import { hasta } from "src/assets/breakpoints";
import { RESULT_KIND } from "../../lib/constants";

const Cuerpo = styled.div`
  padding: 8px 32px 24px;

  ${hasta("mobile")} {
    padding: 8px 20px 20px;
  }
`;

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 280px;
  padding: 32px 24px;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.neutral[50]};
  text-align: center;
`;

const Halo = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  margin-bottom: 4px;
  border-radius: 999px;
  background: ${({ $suave }) => $suave};
`;

const Disco = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 999px;
  background: ${({ $fuerte }) => $fuerte};
  color: ${({ theme }) => theme.colors.neutral[0]};
`;

const Pie = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: 16px 32px 24px;
  border-top: 1px solid ${({ theme }) => theme.colors.neutral[100]};

  ${hasta("mobile")} {
    padding: 16px 20px 20px;
  }
`;

const TITULOS = {
  [RESULT_KIND.SENT]: "Pago enviado",
  [RESULT_KIND.SCHEDULED]: "Pago programado",
  [RESULT_KIND.PENDING]: "Pago pendiente de autorización",
};

const PaymentResult = ({ kind, fechaTexto, destino, montoTexto, onDone }) => {
  const theme = useTheme();

  const paleta = {
    [RESULT_KIND.SENT]: {
      suave: theme.colors.green[100],
      fuerte: theme.colors.green[500],
      Icono: CheckSVG,
    },
    [RESULT_KIND.SCHEDULED]: {
      suave: theme.colors.lightBlue[100],
      fuerte: theme.colors.lightBlue[500],
      Icono: ClockSVG,
    },
    [RESULT_KIND.PENDING]: {
      suave: theme.colors.yellow[100],
      fuerte: theme.colors.yellow[500],
      Icono: ClockSVG,
    },
  }[kind];

  const { Icono } = paleta;

  return (
    <>
      <Cuerpo>
        <Panel>
          <Halo $suave={paleta.suave}>
            <Disco $fuerte={paleta.fuerte}>
              <Icono width="32" height="32" fill="currentColor" />
            </Disco>
          </Halo>
          <Typography
            variant="h4"
            fontWeight="black"
            color={theme.colors.neutral[700]}
            textAlign="center"
          >
            {TITULOS[kind]}
          </Typography>
          {montoTexto && destino && (
            <Typography
              variant="regular"
              color={theme.colors.neutral[600]}
              textAlign="center"
            >
              {montoTexto} a {destino}
            </Typography>
          )}
          {kind === RESULT_KIND.SCHEDULED && (
            <Typography
              variant="small"
              color={theme.colors.neutral[500]}
              textAlign="center"
            >
              Se va a ejecutar el {fechaTexto}.
            </Typography>
          )}
          {kind === RESULT_KIND.PENDING && (
            <Typography
              variant="small"
              color={theme.colors.neutral[500]}
              textAlign="center"
            >
              Podés autorizarlo o cancelarlo desde Pagos.
            </Typography>
          )}
        </Panel>
      </Cuerpo>
      <Pie>
        <Button tone="brand" role="primary" type="button" onClick={onDone}>
          Listo
        </Button>
      </Pie>
    </>
  );
};

PaymentResult.propTypes = {
  kind: PropTypes.oneOf(Object.values(RESULT_KIND)).isRequired,
  fechaTexto: PropTypes.string,
  destino: PropTypes.string,
  montoTexto: PropTypes.string,
  onDone: PropTypes.func.isRequired,
};

export default PaymentResult;
