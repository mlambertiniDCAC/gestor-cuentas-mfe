import { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import styled, { useTheme } from "styled-components";
import {
  ArrowForwardSVG,
  LongArrowDownSVG,
  LongArrowUpSVG,
  MovimientosSVG,
} from "src/assets/SVGLibrarie";
import { InfoMessage } from "src/components/common/InfoMessage";
import Skeleton from "src/components/common/Skeleton";
import { Spinner } from "src/components/common/Spinner";
import PriceWithCents from "src/components/PriceWithCents";
import { agruparPorDia } from "../lib/actividad";
import { ESTADO_SIN_BADGE, TONOS } from "../lib/tonos";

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
  max-height: 480px;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 0;
  }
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
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding: 16px;
  background-color: ${({ theme }) => theme.colors.neutral[0]};
  cursor: ${({ $abrible }) => ($abrible ? "pointer" : "default")};

  &:hover {
    background-color: ${({ theme, $abrible }) =>
      $abrible ? theme.colors.lightBlue[50] : theme.colors.neutral[0]};
  }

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
  flex: 1 1 auto;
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
  flex: 1 1 auto;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  min-width: 0;
`;

const Contraparte = styled.span`
  max-width: 100%;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.neutral[700]};
  font-size: 12px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Concepto = styled.span`
  max-width: 100%;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.neutral[500]};
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Estado = styled.span`
  max-width: 100%;
  overflow: hidden;
  padding: 2px 8px;
  border-radius: 999px;
  background-color: ${({ theme, $tono }) => {
    const [color, fondo] = TONOS[$tono] ?? TONOS.neutral;
    return theme.colors[color][fondo];
  }};
  color: ${({ theme, $tono }) => {
    const [color, , letra] = TONOS[$tono] ?? TONOS.neutral;
    return theme.colors[color][letra];
  }};
  font-size: 10px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const VerDetalle = styled.span`
  position: absolute;
  right: 16px;
  bottom: 8px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  opacity: 0;
  color: ${({ theme }) => theme.colors.lightBlue[500]};
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  pointer-events: none;
  transition: opacity 0.15s ease;

  ${Fila}:hover & {
    opacity: 1;
  }
`;

const Monto = styled.span`
  flex-shrink: 0;
  transition: transform 0.15s ease;

  ${Fila}:hover & {
    transform: ${({ $abrible }) => ($abrible ? "translateY(-8px)" : "none")};
  }

  color: ${({ theme, $credito, $sinEfecto }) => {
    if ($sinEfecto) return theme.colors.neutral[400];
    return $credito ? theme.colors.green[600] : theme.colors.neutral[700];
  }};
  font-size: 14px;
  font-weight: 700;
  text-decoration: ${({ $sinEfecto }) =>
    $sinEfecto ? "line-through" : "none"};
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

const Centinela = styled.div`
  flex-shrink: 0;
  width: 100%;
  height: 1px;
`;

const Paginando = styled.div`
  display: flex;
  justify-content: center;
  padding: 12px 0;
`;

export const FILAS_CARGANDO = 5;

const MARGEN_CENTINELA_PX = 120;

const partes = (monto, credito) =>
  `${credito ? "+ " : ""}${monto ?? ""}`.split(",");

const tieneLetras = (texto) => /\p{L}/u.test(texto ?? "");

const inicial = (texto) => texto.trim().slice(0, 1);

const MiActividad = ({
  movimientos,
  onVerTodo,
  cargando = false,
  paginando = false,
  hayMas = false,
  onPaginar,
  onAbrir,
  error = null,
}) => {
  const theme = useTheme();
  const contenedorRef = useRef(null);
  const centinelaRef = useRef(null);
  const pidiendoRef = useRef(false);
  const onPaginarRef = useRef(onPaginar);

  useEffect(() => {
    onPaginarRef.current = onPaginar;
  }, [onPaginar]);

  useEffect(() => {
    if (!paginando) pidiendoRef.current = false;
  }, [paginando]);

  useEffect(() => {
    const raiz = contenedorRef.current;
    const centinela = centinelaRef.current;
    if (!raiz || !centinela || !hayMas) return undefined;

    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada?.isIntersecting || pidiendoRef.current) return;
        pidiendoRef.current = true;
        onPaginarRef.current?.();
      },
      { root: raiz, rootMargin: `0px 0px ${MARGEN_CENTINELA_PX}px 0px` }
    );

    observador.observe(centinela);
    return () => observador.disconnect();
  }, [hayMas, movimientos.length]);

  const dias = agruparPorDia(movimientos);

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
      ) : error && movimientos.length === 0 ? (
        <InfoMessage variant="danger" message={error} />
      ) : movimientos.length === 0 ? (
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
        <Grupos ref={contenedorRef}>
          {dias.map(({ clave, titulo, items }) => (
            <Dia key={clave}>
              <Fecha>{titulo}</Fecha>
              <Lista>
                {items.map((movimiento) => {
                  const nombre =
                    movimiento.contraparte ||
                    (movimiento.esCredito ? "Ingreso" : "Movimiento");
                  const Flecha = movimiento.esCredito
                    ? LongArrowDownSVG
                    : LongArrowUpSVG;
                  const [entero, centavos] = partes(
                    movimiento.montoFormateado,
                    movimiento.esCredito
                  );
                  return (
                    <Fila
                      key={movimiento.id}
                      $abrible={Boolean(onAbrir)}
                      role={onAbrir ? "button" : undefined}
                      tabIndex={onAbrir ? 0 : undefined}
                      onClick={() => onAbrir?.(movimiento)}
                      onKeyDown={(evento) => {
                        if (evento.key === "Enter" || evento.key === " ") {
                          evento.preventDefault();
                          onAbrir?.(movimiento);
                        }
                      }}
                    >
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
                          {movimiento.concepto && (
                            <Concepto>{movimiento.concepto}</Concepto>
                          )}
                          {movimiento.estado &&
                            movimiento.tono !== ESTADO_SIN_BADGE && (
                              <Estado $tono={movimiento.tono}>
                                {movimiento.estado}
                              </Estado>
                            )}
                        </Texto>
                      </Izquierda>
                      <Monto
                        $credito={movimiento.esCredito}
                        $sinEfecto={movimiento.sinEfecto}
                        $abrible={Boolean(onAbrir)}
                      >
                        <PriceWithCents price={entero} cents={centavos} />
                      </Monto>
                      {onAbrir && (
                        <VerDetalle aria-hidden="true">
                          Ver detalle
                          <ArrowForwardSVG
                            width="10"
                            height="10"
                            fill="currentColor"
                          />
                        </VerDetalle>
                      )}
                    </Fila>
                  );
                })}
              </Lista>
            </Dia>
          ))}
          {hayMas && <Centinela ref={centinelaRef} />}
          {paginando && (
            <Paginando>
              <Spinner size={28} />
            </Paginando>
          )}
        </Grupos>
      )}
    </Bloque>
  );
};

MiActividad.propTypes = {
  movimientos: PropTypes.array.isRequired,
  onVerTodo: PropTypes.func.isRequired,
  cargando: PropTypes.bool,
  paginando: PropTypes.bool,
  hayMas: PropTypes.bool,
  onPaginar: PropTypes.func,
  onAbrir: PropTypes.func,
  error: PropTypes.string,
};

export default MiActividad;
