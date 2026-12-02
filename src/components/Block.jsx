import PropTypes from "prop-types";
import styled from "styled-components";
import { hasta } from "src/assets/breakpoints";

const Contenedor = styled.div`
  display: flex;
  position: relative;
  align-items: center;
  gap: 20px;
  min-height: 120px;
  padding: 20px;
  border-radius: 6px;
  background-color: ${({ theme, $variant }) =>
    $variant === "primary"
      ? theme.colors.neutral[200]
      : theme.colors.neutral[100]};

  ${hasta("mobile")} {
    min-height: 0;
    padding: 16px;
    gap: 16px;
  }
`;

const Icono = styled.div`
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  padding: 10px;
  border-radius: 10px;
  background-color: ${({ theme, $variant }) =>
    $variant === "primary"
      ? theme.colors.neutral[300]
      : theme.colors.neutral[150]};
`;

const Cuerpo = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 5px;
  min-width: 0;
`;

const Titulo = styled.span`
  color: ${({ theme }) => theme.colors.neutral[600]};
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0.6px;
  text-transform: uppercase;
`;

/**
 * Card con ícono, título chico y contenido, portada de `Block` de dcp-frontend
 * (`src/components/Block/Block.jsx`) para que las dos apps se vean igual.
 * Queda afuera el panel de info reversible, que acá no tiene qué mostrar.
 */
const Block = ({ title, icon, children, variant = "secondary", className }) => (
  <Contenedor $variant={variant} className={className}>
    {icon && <Icono $variant={variant}>{icon}</Icono>}
    <Cuerpo>
      <Titulo>{title}</Titulo>
      {children}
    </Cuerpo>
  </Contenedor>
);

Block.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.node,
  children: PropTypes.node,
  variant: PropTypes.oneOf(["primary", "secondary"]),
  className: PropTypes.string,
};

export default Block;
