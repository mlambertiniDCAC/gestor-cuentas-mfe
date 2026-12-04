import PropTypes from "prop-types";
import styled, { useTheme } from "styled-components";
import { LongArrowDownSVG, LongArrowUpSVG } from "src/assets/SVGLibrarie";
import PriceWithCents from "src/components/PriceWithCents";
import VolverLink from "src/components/VolverLink";
import { ESTADO_SIN_BADGE, TONOS } from "../lib/tonos";

const Pagina = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
`;

const Tarjeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  border-radius: 12px;
  background-color: ${({ theme }) => theme.colors.neutral[50]};
`;

const Resumen = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 24px 16px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.neutral[0]};
  text-align: center;
`;

const Avatar = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: ${({ theme, $credito }) =>
    $credito ? theme.colors.green[50] : theme.colors.lightBlue[50]};
  color: ${({ theme, $credito }) =>
    $credito ? theme.colors.green[600] : theme.colors.blue[500]};
  font-size: 22px;
  font-weight: 700;
  text-transform: uppercase;
`;

const Tipo = styled.span`
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 14px;
  font-weight: 700;
`;

const Importe = styled.span`
  position: relative;
  display: inline-flex;
  align-items: baseline;
  color: ${({ theme, $credito, $sinEfecto }) => {
    if ($sinEfecto) return theme.colors.neutral[400];
    return $credito ? theme.colors.green[600] : theme.colors.neutral[700];
  }};
  font-size: 32px;
  font-weight: 700;

  &::after {
    content: "";
    display: ${({ $sinEfecto }) => ($sinEfecto ? "block" : "none")};
    position: absolute;
    top: 50%;
    right: 0;
    left: 0;
    height: 2px;
    background-color: currentColor;
    transform: translateY(-50%);
  }
`;

const Linea = styled.span`
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 13px;
`;

const Estado = styled.span`
  padding: 3px 10px;
  border-radius: 999px;
  background-color: ${({ theme, $tono }) => {
    const [color, fondo] = TONOS[$tono] ?? TONOS.neutral;
    return theme.colors[color][fondo];
  }};
  color: ${({ theme, $tono }) => {
    const [color, , letra] = TONOS[$tono] ?? TONOS.neutral;
    return theme.colors[color][letra];
  }};
  font-size: 11px;
  font-weight: 700;
`;

const Grupo = styled.dl`
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  overflow: hidden;
  border-radius: 8px;
`;

const Fila = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  background-color: ${({ theme }) => theme.colors.neutral[0]};
`;

const Etiqueta = styled.dt`
  flex: 0 0 auto;
  min-width: 0;
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 12px;
`;

const Valor = styled.dd`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
  color: ${({ theme, $fuerte }) =>
    $fuerte ? theme.colors.neutral[700] : theme.colors.neutral[600]};
  font-size: 12px;
  font-weight: 700;
  text-align: right;
`;

const Nota = styled.span`
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 11px;
  font-weight: 400;
`;

const partes = (monto, credito) =>
  `${credito ? "+ " : ""}${monto ?? ""}`.split(",");

const tieneLetras = (texto) => /\p{L}/u.test(texto ?? "");

const FilaDato = ({ etiqueta, valor, nota, fuerte = false }) =>
  valor ? (
    <Fila>
      <Etiqueta>{etiqueta}</Etiqueta>
      <Valor $fuerte={fuerte}>
        <span>{valor}</span>
        {nota && <Nota>{nota}</Nota>}
      </Valor>
    </Fila>
  ) : null;

FilaDato.propTypes = {
  etiqueta: PropTypes.string.isRequired,
  valor: PropTypes.string,
  nota: PropTypes.string,
  fuerte: PropTypes.bool,
};

const DetalleMovimiento = ({
  movimiento,
  comprobante = null,
  onVolver,
  textoVolver = "Volver",
}) => {
  const theme = useTheme();
  const Flecha = movimiento.esCredito ? LongArrowDownSVG : LongArrowUpSVG;
  const nombre =
    movimiento.contraparte || (movimiento.esCredito ? "Ingreso" : "Movimiento");
  const [entero, centavos] = partes(
    movimiento.montoFormateado,
    movimiento.esCredito
  );
  const { desglose } = movimiento;
  const parte = movimiento.esCredito
    ? comprobante?.remitente
    : comprobante?.destinatario;
  const etiquetaParte = movimiento.esCredito ? "Remitente" : "Destinatario";
  const hayDesglose = Boolean(
    desglose?.transferido || desglose?.impuestos || desglose?.total
  );

  return (
    <Pagina>
      <VolverLink onClick={onVolver}>{textoVolver}</VolverLink>
      <Tarjeta>
        <Resumen>
          <Avatar $credito={movimiento.esCredito} aria-hidden="true">
            {tieneLetras(movimiento.contraparte) ? (
              movimiento.contraparte.trim().slice(0, 1)
            ) : (
              <Flecha width="16" height="22" />
            )}
          </Avatar>
          <Tipo>{movimiento.metodoPago || nombre}</Tipo>
          <Importe
            $credito={movimiento.esCredito}
            $sinEfecto={movimiento.sinEfecto}
          >
            <PriceWithCents price={entero} cents={centavos} />
          </Importe>
          {movimiento.fechaCreado && <Linea>{movimiento.fechaCreado}</Linea>}
          {movimiento.conceptoEscrito && (
            <Linea>{movimiento.conceptoEscrito}</Linea>
          )}
          {movimiento.estado && movimiento.tono !== ESTADO_SIN_BADGE && (
            <Estado $tono={movimiento.tono}>{movimiento.estado}</Estado>
          )}
          {movimiento.estado && movimiento.tono === ESTADO_SIN_BADGE && (
            <Linea style={{ color: theme.colors.green[600], fontWeight: 700 }}>
              {movimiento.estado}
            </Linea>
          )}
        </Resumen>

        <Grupo>
          <FilaDato
            etiqueta={etiquetaParte}
            valor={parte?.nombre || movimiento.contraparte}
            nota={parte?.nombre ? movimiento.contraparte : undefined}
          />
          <FilaDato etiqueta="Banco" valor={parte?.banco} />
          <FilaDato etiqueta="N° de movimiento" valor={`#${movimiento.id}`} />
          <FilaDato
            etiqueta="N° de operación"
            valor={comprobante?.numeroOperacion}
          />
          <FilaDato
            etiqueta="ID de transacción"
            valor={comprobante?.idTransaccion}
          />
        </Grupo>

        {hayDesglose && (
          <Grupo>
            <FilaDato
              etiqueta={
                movimiento.esCredito ? "Monto acreditado" : "Monto transferido"
              }
              valor={desglose.transferido}
            />
            <FilaDato
              etiqueta="Retención impositiva"
              valor={desglose.impuestos}
            />
            <FilaDato etiqueta="Total" valor={desglose.total} fuerte />
          </Grupo>
        )}

        <Grupo>
          <FilaDato etiqueta="Autorizado" valor={movimiento.fechaAutorizado} />
          <FilaDato etiqueta="Ejecución" valor={movimiento.fechaEjecucion} />
          <FilaDato etiqueta="Motivo" valor={movimiento.motivo} />
        </Grupo>
      </Tarjeta>
    </Pagina>
  );
};

DetalleMovimiento.propTypes = {
  movimiento: PropTypes.object.isRequired,
  comprobante: PropTypes.shape({
    idTransaccion: PropTypes.string,
    numeroOperacion: PropTypes.string,
    remitente: PropTypes.object,
    destinatario: PropTypes.object,
  }),
  onVolver: PropTypes.func.isRequired,
  textoVolver: PropTypes.string,
};

export default DetalleMovimiento;
