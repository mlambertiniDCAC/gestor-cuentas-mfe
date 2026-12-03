import { useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { Button } from "src/components/Button";
import { InfoMessage } from "src/components/common/InfoMessage";
import { Typography } from "src/components/Typography";
import CampoFecha from "src/components/Form/CampoFecha";
import { hasta } from "src/assets/breakpoints";
import {
  buildPaymentSchema,
  tipoDeDestino,
  valoresInicialesDePago,
} from "../../lib/paymentSchema";
import { DESTINO_TIPO } from "../../lib/constants";

const Cuerpo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 8px 32px 24px;

  input,
  select {
    width: 100%;
    height: 48px;
    padding: 0 14px;
    border-radius: 8px;
    border: 1px solid ${({ theme }) => theme.colors.neutral[200]};
    background: ${({ theme }) => theme.colors.neutral[0]};
    font-family: inherit;
    font-size: 15px;
    color: ${({ theme }) => theme.colors.neutral[700]};
  }

  input:focus,
  select:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.lightBlue[500]};
  }

  ${hasta("mobile")} {
    padding: 8px 20px 20px;
  }
`;

const Bloque = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Fila = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  ${hasta("tablet")} {
    grid-template-columns: 1fr;
  }
`;

/**
 * El monto es lo primero y lo más grande: es un pago, no un formulario. El
 * signo va dentro de la caja y el input no tiene borde propio.
 */
const CajaMonto = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 18px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.neutral[200]};
  background: ${({ theme }) => theme.colors.neutral[50]};

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.lightBlue[500]};
    background: ${({ theme }) => theme.colors.neutral[0]};
  }

  span {
    color: ${({ theme }) => theme.colors.neutral[500]};
    font-size: 28px;
    font-weight: 300;
  }

  input {
    height: 72px;
    padding: 0;
    border: 0;
    background: transparent;
    font-size: 32px;
    font-weight: 700;
    letter-spacing: -1px;
    color: ${({ theme }) => theme.colors.neutral[700]};
  }

  input:focus {
    border: 0;
  }
`;

const Pista = styled.span`
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 13px;
`;

const Desplegar = styled.button`
  align-self: flex-start;
  padding: 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.lightBlue[500]};
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.lightBlue[600]};
  }
`;

const Opcionales = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 4px;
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

const Rotulo = ({ children }) => (
  <Typography variant="small" color="#666666" fontWeight="bold">
    {children}
  </Typography>
);

Rotulo.propTypes = { children: PropTypes.node.isRequired };

const ErrorText = ({ name }) => (
  <ErrorMessage name={name}>
    {(message) => (
      <Typography variant="small" color="#c0392b">
        {message}
      </Typography>
    )}
  </ErrorMessage>
);

ErrorText.propTypes = { name: PropTypes.string.isRequired };

const PISTA_DEL_DESTINO = {
  [DESTINO_TIPO.CBU]: "Le vamos a pagar a un CBU o CVU",
  [DESTINO_TIPO.ALIAS]: "Le vamos a pagar a un alias",
};

const PaymentForm = ({
  motivos,
  initialValues,
  onSubmit,
  onCancel,
  error,
  submitting,
}) => {
  const [conDetalle, setConDetalle] = useState(
    Boolean(initialValues?.detalle || initialValues?.emails)
  );

  return (
    <Formik
      initialValues={initialValues ?? valoresInicialesDePago()}
      validationSchema={buildPaymentSchema()}
      onSubmit={onSubmit}
    >
      {({ values, setFieldValue }) => (
        <Form noValidate>
          <Cuerpo>
            <Bloque>
              <Rotulo>¿Cuánto querés pagar?</Rotulo>
              <CajaMonto>
                <span>$</span>
                <Field
                  name="monto"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  aria-label="Monto"
                />
              </CajaMonto>
              <ErrorText name="monto" />
            </Bloque>

            <Bloque>
              <Rotulo>¿A quién le pagás?</Rotulo>
              <Field
                name="destino"
                placeholder="Alias, CBU o CVU"
                aria-label="Alias, CBU o CVU de destino"
              />
              {values.destino.trim() ? (
                <Pista>
                  {PISTA_DEL_DESTINO[tipoDeDestino(values.destino)]}
                </Pista>
              ) : null}
              <ErrorText name="destino" />
            </Bloque>

            <Fila>
              <Bloque>
                <Rotulo>¿Qué día?</Rotulo>
                <CampoFecha
                  etiqueta="Fecha de pago"
                  valor={values.fechaProgramada}
                  desde={new Date()}
                  onCambiar={(dia) => setFieldValue("fechaProgramada", dia)}
                />
                <ErrorText name="fechaProgramada" />
              </Bloque>
              <Bloque>
                <Rotulo>Motivo</Rotulo>
                <Field as="select" name="motivoPago" aria-label="Motivo">
                  <option value="">Elegí un motivo</option>
                  {motivos.map((motivo) => (
                    <option key={motivo.codigo} value={motivo.codigo}>
                      {motivo.descripcion}
                    </option>
                  ))}
                </Field>
                <ErrorText name="motivoPago" />
              </Bloque>
            </Fila>

            {conDetalle ? (
              <Opcionales>
                <Bloque>
                  <Rotulo>Concepto</Rotulo>
                  <Field
                    name="detalle"
                    placeholder="Para qué es este pago"
                    aria-label="Concepto"
                  />
                  <ErrorText name="detalle" />
                </Bloque>
                <Bloque>
                  <Rotulo>Avisar por mail</Rotulo>
                  <Field
                    name="emails"
                    placeholder="Separados por coma"
                    aria-label="Mails de aviso"
                  />
                  <ErrorText name="emails" />
                </Bloque>
              </Opcionales>
            ) : (
              <Desplegar type="button" onClick={() => setConDetalle(true)}>
                + Agregar un concepto o avisar por mail
              </Desplegar>
            )}

            {error && <InfoMessage variant="danger" message={error} />}
          </Cuerpo>
          <Pie>
            <Button
              tone="neutral"
              role="secondary"
              type="button"
              onClick={onCancel}
            >
              Cancelar
            </Button>
            <Button
              tone="brand"
              role="primary"
              type="submit"
              loading={submitting}
              disabled={submitting}
            >
              Continuar
            </Button>
          </Pie>
        </Form>
      )}
    </Formik>
  );
};

PaymentForm.propTypes = {
  motivos: PropTypes.arrayOf(
    PropTypes.shape({ codigo: PropTypes.string, descripcion: PropTypes.string })
  ).isRequired,
  initialValues: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  error: PropTypes.string,
  submitting: PropTypes.bool,
};

export default PaymentForm;
