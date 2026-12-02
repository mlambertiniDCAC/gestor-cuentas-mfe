import PropTypes from "prop-types";
import styled from "styled-components";
import { NavLink } from "react-router-dom";
import { useDispatch } from "react-redux";
import { HomeSVG, OrdenPagoSVG, SignOutSVG } from "src/assets/SVGLibrarie";
import { hasta } from "src/assets/breakpoints";
import Marca from "src/components/Marca";
import { logout } from "src/features/auth/authSlice";

const Columna = styled.aside`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 10px;
  width: 232px;
  min-height: 100vh;
  padding: 28px 10px 16px;
  border-right: 1px solid ${({ theme }) => theme.colors.neutral[100]};
  background: ${({ theme }) => theme.colors.neutral[50]};
  position: sticky;
  top: 0;

  ${hasta("tablet")} {
    position: static;
    width: 100%;
    min-height: 0;
    padding: 12px 16px;
    border-right: 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.neutral[100]};
  }
`;

const Logo = styled.div`
  padding: 0 10px 8px;
`;

const Menu = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 0;

  ${hasta("tablet")} {
    flex-direction: row;
    padding: 8px 0 0;
  }
`;

const Item = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 0 10px;
  border-radius: 6px;
  color: ${({ theme }) => theme.colors.neutral[600]};
  text-decoration: none;
  font-size: 15px;

  svg {
    flex-shrink: 0;
  }

  &:hover {
    background: ${({ theme }) => theme.colors.neutral[100]};
  }

  &.active {
    background: ${({ theme }) => theme.colors.neutral[0]};
    color: ${({ theme }) => theme.colors.lightBlue[500]};
    font-weight: 700;
  }
`;

const Pie = styled.div`
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid ${({ theme }) => theme.colors.neutral[100]};

  ${hasta("tablet")} {
    margin-top: 0;
    border-top: 0;
    padding-top: 0;
  }
`;

const Salir = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  height: 40px;
  padding: 0 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: ${({ theme }) => theme.colors.neutral[600]};
  font-family: inherit;
  font-size: 15px;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.neutral[100]};
  }
`;

const Encabezado = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  ${hasta("tablet")} {
    width: 100%;
  }
`;

const ITEMS = [
  { to: "/", label: "Inicio", Icono: HomeSVG, exact: true },
  { to: "/pagos", label: "Pagos", Icono: OrdenPagoSVG },
];

const Sidebar = ({ className }) => {
  const dispatch = useDispatch();

  return (
    <Columna className={className}>
      <Encabezado>
        <Logo>
          <Marca chica />
        </Logo>
      </Encabezado>
      <Menu>
        {ITEMS.map(({ to, label, Icono, exact }) => (
          <Item key={to} to={to} end={exact}>
            <Icono width="20" height="20" fill="currentColor" />
            {label}
          </Item>
        ))}
      </Menu>
      <Pie>
        <Salir type="button" onClick={() => dispatch(logout())}>
          <SignOutSVG width="20" height="20" fill="currentColor" />
          Cerrar sesión
        </Salir>
      </Pie>
    </Columna>
  );
};

Sidebar.propTypes = {
  className: PropTypes.string,
};

export default Sidebar;
