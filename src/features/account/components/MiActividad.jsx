import PropTypes from "prop-types";
import styled from "styled-components";
import { LongArrowDownSVG, LongArrowUpSVG } from "src/assets/SVGLibrarie";
import { hasta } from "src/assets/breakpoints";
import PriceWithCents from "src/components/PriceWithCents";
import { agruparPorDia } from "../lib/actividad";

const Bloque = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.neutral[100]};
  background: ${({ theme }) => theme.colors.neutral[0]};
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);

  ${hasta("mobile")} {
    padding: 20px 16px;
  }
`;

const Encabezado = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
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

const Dia = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Fecha = styled.span`
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 12px;
  font-weight: 400;
`;

const Lista = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Fila = styled.li`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
`;

const Avatar = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: ${({ theme, $credito }) =>
    $credito ? theme.colors.green[50] : theme.colors.lightBlue[50]};
`;

const Texto = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex: 1;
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
  font-weight: 400;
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
  margin: 0;
  padding: 8px 0;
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
        dias.map(({ clave, titulo, items }) => (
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
                    <Avatar $credito={movimiento.esCredito} aria-hidden="true">
                      <Flecha width="10" height="14" />
                    </Avatar>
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
                    <Monto $credito={movimiento.esCredito}>
                      <PriceWithCents price={entero} cents={centavos} />
                    </Monto>
                  </Fila>
                );
              })}
            </Lista>
          </Dia>
        ))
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
