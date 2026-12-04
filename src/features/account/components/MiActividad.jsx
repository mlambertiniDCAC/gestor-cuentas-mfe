import PropTypes from "prop-types";
import styled, { useTheme } from "styled-components";
import {
  LongArrowDownSVG,
  LongArrowUpSVG,
  MovimientosSVG,
} from "src/assets/SVGLibrarie";
import Skeleton from "src/components/common/Skeleton";
import PriceWithCents from "src/components/PriceWithCents";
import { agruparPorDia } from "../lib/actividad";

const Bloque = styled.section`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  padding: 20px;
  border-radius: 6px;
  background-color: ${({ theme }) => theme.colors.neutral[50]};
`;

const Encabezado = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
`;

const Titulo = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 16px;
  font-weight: 900;
`;

const VerTodo = styled.button`
  border: 0;
  padding: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.blue[500]};
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

const Grupos = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  min-width: 0;
`;

const Dia = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
`;

const Fecha = styled.span`
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 12px;
`;

const Lista = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Fila = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding: 16px;
  background-color: ${({ theme }) => theme.colors.neutral[0]};

  &:first-child {
    border-radius: 8px 8px 0 0;
  }

  &:last-child {
    border-radius: 0 0 8px 8px;
  }

  &:only-child {
    border-radius: 8px;
  }
`;

const Izquierda = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
`;

const Avatar = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: ${({ theme, $credito }) =>
    $credito ? theme.colors.green[50] : theme.colors.lightBlue[50]};
  color: ${({ theme, $credito }) =>
    $credito ? theme.colors.green[600] : theme.colors.blue[500]};
  font-size: 16px;
  font-weight: 700;
  text-transform: uppercase;
`;

const Texto = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
`;

const Contraparte = styled.span`
  overflow: hidden;
  color: ${({ theme }) => theme.colors.neutral[700]};
  font-size: 12px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Concepto = styled.span`
  overflow: hidden;
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Monto = styled.span`
  flex-shrink: 0;
  color: ${({ theme, $credito }) =>
    $credito ? theme.colors.green[600] : theme.colors.neutral[700]};
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
`;

const Vacio = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 40px 16px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.neutral[0]};
  text-align: center;
`;

const VacioTitulo = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.neutral[600]};
  font-size: 14px;
  font-weight: 700;
`;

const VacioMensaje = styled.p`
  max-width: 260px;
  margin: 0;
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 12px;
`;

const TextoCargando = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const TOPE = 5;

export const FILAS_CARGANDO = 5;

const partes = (monto) => (monto ?? "").split(",");

const tieneLetras = (texto) => /\p{L}/u.test(texto ?? "");

const inicial = (texto) => texto.trim().slice(0, 1);

const MiActividad = ({ movimientos, onVerTodo, cargando = false }) => {
  const ultimos = movimientos.slice(0, TOPE);
  const dias = agruparPorDia(ultimos);
  const theme = useTheme();

  return (
    <Bloque>
      <Encabezado>
        <Titulo>Mi Actividad</Titulo>
        {movimientos.length > 0 && !cargando && (
          <VerTodo type="button" onClick={onVerTodo}>
            Ver todos
          </VerTodo>
        )}
      </Encabezado>

      {cargando ? (
        <Lista aria-hidden="true">
          {Array.from({ length: FILAS_CARGANDO }, (_, fila) => (
            <Fila key={fila}>
              <Izquierda>
                <Skeleton width="40px" height="40px" borderRadius="50%" />
                <TextoCargando>
                  <Skeleton width="130px" height="12px" />
                  <Skeleton width="80px" height="10px" />
                </TextoCargando>
              </Izquierda>
              <Skeleton width="90px" height="14px" />
            </Fila>
          ))}
        </Lista>
      ) : ultimos.length === 0 ? (
        <Vacio>
          <MovimientosSVG
            width="28"
            height="25"
            fill={theme.colors.neutral[200]}
          />
          <VacioTitulo>Todavía no hay movimientos</VacioTitulo>
          <VacioMensaje>
            Acá vas a ver los pagos que hagas y lo que entre a tu cuenta.
          </VacioMensaje>
        </Vacio>
      ) : (
        <Grupos>
          {dias.map(({ clave, titulo, items }) => (
            <Dia key={clave}>
              <Fecha>{titulo}</Fecha>
              <Lista>
                {items.map((movimiento) => {
                  const nombre = movimiento.contraparte || "Movimiento";
                  const Flecha = movimiento.esCredito
                    ? LongArrowDownSVG
                    : LongArrowUpSVG;
                  const concepto =
                    movimiento.detalle ||
                    (movimiento.esCredito ? "Ingreso" : "Transferencia");
                  const [entero, centavos] = partes(movimiento.montoFormateado);
                  return (
                    <Fila key={movimiento.id}>
                      <Izquierda>
                        <Avatar
                          $credito={movimiento.esCredito}
                          aria-hidden="true"
                        >
                          {tieneLetras(movimiento.contraparte) ? (
                            inicial(nombre)
                          ) : (
                            <Flecha width="10" height="14" />
                          )}
                        </Avatar>
                        <Texto>
                          <Contraparte>{nombre}</Contraparte>
                          <Concepto>{concepto}</Concepto>
                        </Texto>
                      </Izquierda>
                      <Monto $credito={movimiento.esCredito}>
                        <PriceWithCents price={entero} cents={centavos} />
                      </Monto>
                    </Fila>
                  );
                })}
              </Lista>
            </Dia>
          ))}
        </Grupos>
      )}
    </Bloque>
  );
};

MiActividad.propTypes = {
  movimientos: PropTypes.array.isRequired,
  onVerTodo: PropTypes.func.isRequired,
  cargando: PropTypes.bool,
};

export default MiActividad;
