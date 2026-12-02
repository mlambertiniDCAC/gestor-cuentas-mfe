import PropTypes from "prop-types";
import styled from "styled-components";
import { hasta } from "src/assets/breakpoints";

const Bloque = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  border-radius: ${({ theme }) => theme.radii.card};
  background-color: ${({ theme }) => theme.colors.neutral[50]};
`;

const Encabezado = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 12px 0;
`;

const Titulo = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 13px;
  font-weight: 300;
  letter-spacing: 0.4px;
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
  padding: 8px 24px;
  list-style: none;
  border-radius: ${({ theme }) => theme.radii.cardInner};
  background-color: ${({ theme }) => theme.colors.neutral[0]};

  ${hasta("mobile")} {
    padding: 8px 16px;
  }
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
