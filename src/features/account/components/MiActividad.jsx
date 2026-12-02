import PropTypes from "prop-types";
import styled from "styled-components";
import { LongArrowDownSVG, LongArrowUpSVG } from "src/assets/SVGLibrarie";
import PriceWithCents from "src/components/PriceWithCents";
import { agruparPorDia } from "../lib/actividad";

/**
 * Lista de actividad con la forma del `ActivityList` de dcp-frontend: la card
 * es gris (neutral[50]) y las filas van blancas adentro, separadas por 2px y
 * con las puntas redondeadas en la primera y la última de cada día.
 */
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

const Icono = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 4px;
  border-radius: 10px;
  background-color: ${({ theme, $credito }) =>
    $credito ? theme.colors.green[50] : theme.colors.lightBlue[50]};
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
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 12px;
`;

const Monto = styled.span`
  flex-shrink: 0;
  color: ${({ theme, $credito }) =>
    $credito ? theme.colors.green[600] : theme.colors.neutral[700]};
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
`;

const Vacio = styled.p`
  width: 100%;
  margin: 0;
  padding: 16px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.neutral[0]};
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 13px;
`;

export const TOPE = 5;

const partes = (monto) => (monto ?? "").split(",");

const MiActividad = ({ movimientos, onVerTodo, cargando = false }) => {
  const ultimos = movimientos.slice(0, TOPE);
  const dias = agruparPorDia(ultimos);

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

      {ultimos.length === 0 ? (
        <Vacio>
          {cargando
            ? "Buscando tu actividad…"
            : "Todavía no hay actividad en esta cuenta."}
        </Vacio>
      ) : (
        <Grupos>
          {dias.map(({ clave, titulo, items }) => (
            <Dia key={clave}>
              <Fecha>{titulo}</Fecha>
              <Lista>
                {items.map((movimiento) => {
                  const Flecha = movimiento.esCredito
                    ? LongArrowDownSVG
                    : LongArrowUpSVG;
                  const [entero, centavos] = partes(movimiento.montoFormateado);
                  return (
                    <Fila key={movimiento.id}>
                      <Izquierda>
                        <Icono
                          $credito={movimiento.esCredito}
                          aria-hidden="true"
                        >
                          <Flecha width="10" height="14" />
                        </Icono>
                        <Texto>
                          <Contraparte>
                            {movimiento.contraparte ||
                              movimiento.detalle ||
                              "Movimiento"}
                          </Contraparte>
                          <Concepto>
                            {movimiento.esCredito ? "Ingreso" : "Transferencia"}
                          </Concepto>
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
