import PropTypes from "prop-types";
import styled from "styled-components";
import { hasta } from "src/assets/breakpoints";

const Bloque = styled.section`
  display: flex;
  flex-direction: column;
  gap: 4px;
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
  color: ${({ theme }) => theme.colors.neutral[600]};
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0.6px;
  text-transform: uppercase;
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

const Lista = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Fila = styled.li`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 0;

  & + & {
    border-top: 1px solid ${({ theme }) => theme.colors.neutral[100]};
  }
`;

const Texto = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

const Contraparte = styled.span`
  color: ${({ theme }) => theme.colors.neutral[700]};
  font-size: 15px;
  font-weight: 400;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Fecha = styled.span`
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 13px;
  font-weight: 300;
`;

const Monto = styled.span`
  flex: 0 0 auto;
  color: ${({ theme, $credito }) =>
    $credito ? theme.colors.green[600] : theme.colors.neutral[700]};
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
`;

const Vacio = styled.p`
  margin: 0;
  padding: 20px 0;
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 14px;
  font-weight: 300;
`;

export const TOPE = 4;

const UltimosMovimientos = ({ movimientos, onVerTodo, cargando = false }) => {
  const ultimos = movimientos.slice(0, TOPE);

  return (
    <Bloque>
      <Encabezado>
        <Titulo>Últimos movimientos</Titulo>
        {movimientos.length > 0 && !cargando && (
          <VerTodo type="button" onClick={onVerTodo}>
            Ver todos
          </VerTodo>
        )}
      </Encabezado>
      <Lista>
        {ultimos.length === 0 ? (
          <Vacio>
            {cargando
              ? "Buscando tus movimientos…"
              : "Todavía no hay movimientos en esta cuenta."}
          </Vacio>
        ) : (
          ultimos.map((movimiento) => (
            <Fila key={movimiento.id}>
              <Texto>
                <Contraparte>
                  {movimiento.contraparte || movimiento.detalle || "Movimiento"}
                </Contraparte>
                <Fecha>{movimiento.fechaTexto}</Fecha>
              </Texto>
              <Monto $credito={movimiento.esCredito}>
                {movimiento.montoFormateado}
              </Monto>
            </Fila>
          ))
        )}
      </Lista>
    </Bloque>
  );
};

UltimosMovimientos.propTypes = {
  movimientos: PropTypes.array.isRequired,
  onVerTodo: PropTypes.func.isRequired,
  cargando: PropTypes.bool,
};

export default UltimosMovimientos;
