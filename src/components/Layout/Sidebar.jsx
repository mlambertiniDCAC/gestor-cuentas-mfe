import PropTypes from "prop-types";
import styled from "styled-components";
import { NavLink } from "react-router-dom";
import { useDispatch } from "react-redux";
import { HomeSVG, OrdenPagoSVG, SignOutSVG } from "src/assets/SVGLibrarie";
import {
  SIDEBAR_COLAPSADO,
  SIDEBAR_COLAPSADO_CHICO,
  SIDEBAR_EXPANDIDO,
  hasta,
  sidebarExpandido,
} from "src/assets/breakpoints";
import Marca from "src/components/Marca";
import { logout } from "src/features/auth/authSlice";

/**
 * Sidebar con la misma mecánica que el de dcp-frontend: siempre a la
 * izquierda, colapsado a solo íconos cuando la pantalla no da para las
 * etiquetas. Nunca se convierte en una barra superior.
 */
const Columna = styled.aside`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 8px;
  width: ${SIDEBAR_COLAPSADO}px;
  min-height: 100vh;
  padding: 40px 10px 16px;
  border-right: 1px solid ${({ theme }) => theme.colors.neutral[100]};
  background: ${({ theme }) => theme.colors.neutral[50]};
  position: sticky;
  top: 0;
  align-self: flex-start;

  ${hasta("mobile")} {
    width: ${SIDEBAR_COLAPSADO_CHICO}px;
    padding: 24px 6px 12px;
  }

  ${sidebarExpandido} {
    width: ${SIDEBAR_EXPANDIDO}px;
    padding: 40px 10px 16px;
  }
`;

const Logo = styled.div`
  display: flex;
  justify-content: center;
  padding-bottom: 8px;

  ${sidebarExpandido} {
    justify-content: flex-start;
    padding: 0 10px 8px;
  }
`;

/** Marca compacta para el sidebar colapsado: el logotipo entero no entra. */
const Isotipo = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.blue[500]};
  color: ${({ theme }) => theme.colors.neutral[0]};
  font-size: 12px;
  font-weight: 900;
  letter-spacing: -0.5px;

  ${sidebarExpandido} {
    display: none;
  }
`;

const MarcaCompleta = styled.div`
  display: none;

  ${sidebarExpandido} {
    display: block;
  }
`;

const Menu = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px 0;
`;

const base = `
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  font-family: inherit;
  font-size: 15px;
  text-decoration: none;
  cursor: pointer;

  svg {
    flex-shrink: 0;
  }
`;

const Etiqueta = styled.span`
  display: none;

  ${sidebarExpandido} {
    display: inline;
  }
`;

const Item = styled(NavLink)`
  ${base}
  color: ${({ theme }) => theme.colors.neutral[600]};

  &:hover {
    background: ${({ theme }) => theme.colors.neutral[100]};
  }

  &.active {
    background: ${({ theme }) => theme.colors.neutral[0]};
    color: ${({ theme }) => theme.colors.lightBlue[500]};
    font-weight: 700;
  }

  ${sidebarExpandido} {
    justify-content: flex-start;
    padding: 0 10px;
  }
`;

const Salir = styled.button`
  ${base}
  width: 100%;
  color: ${({ theme }) => theme.colors.neutral[600]};

  &:hover {
    background: ${({ theme }) => theme.colors.neutral[100]};
  }

  ${sidebarExpandido} {
    justify-content: flex-start;
    padding: 0 10px;
  }
`;

const Pie = styled.div`
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid ${({ theme }) => theme.colors.neutral[100]};
`;

const ITEMS = [
  { to: "/", label: "Inicio", Icono: HomeSVG, exact: true },
  { to: "/pagos", label: "Pagos", Icono: OrdenPagoSVG },
];

const Sidebar = ({ className }) => {
  const dispatch = useDispatch();

  return (
    <Columna className={className}>
      <Logo>
        <Isotipo aria-hidden="true">dC</Isotipo>
        <MarcaCompleta>
          <Marca chica />
        </MarcaCompleta>
      </Logo>
      <Menu>
        {ITEMS.map(({ to, label, Icono, exact }) => (
          <Item key={to} to={to} end={exact} title={label} aria-label={label}>
            <Icono width="20" height="20" fill="currentColor" />
            <Etiqueta>{label}</Etiqueta>
          </Item>
        ))}
      </Menu>
      <Pie>
        <Salir
          type="button"
          onClick={() => dispatch(logout())}
          title="Cerrar sesión"
          aria-label="Cerrar sesión"
        >
          <SignOutSVG width="20" height="20" fill="currentColor" />
          <Etiqueta>Cerrar sesión</Etiqueta>
        </Salir>
      </Pie>
    </Columna>
  );
};

Sidebar.propTypes = {
  className: PropTypes.string,
};

export default Sidebar;
