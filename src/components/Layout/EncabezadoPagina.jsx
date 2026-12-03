import PropTypes from "prop-types";
import styled, { useTheme } from "styled-components";
import { hasta } from "src/assets/breakpoints";
import { Typography } from "src/components/Typography";

const Barra = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding: 16px 24px;
  background: ${({ theme }) => theme.colors.neutral[50]};

  ${hasta("mobile")} {
    padding: 12px 16px;
  }
`;

const Titulo = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
`;

const Acciones = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 48px;
  flex-shrink: 0;
`;

const EncabezadoPagina = ({ titulo, children }) => {
  const theme = useTheme();

  return (
    <Barra>
      <Titulo>
        <Typography
          variant="h5"
          color={theme.colors.neutral[600]}
          fontWeight="black"
          whiteSpace="nowrap"
        >
          {titulo}
        </Typography>
        <Typography
          variant="regular"
          color={theme.colors.neutral[500]}
          whiteSpace="nowrap"
        >
          al {new Date().toLocaleDateString("es-AR")}
        </Typography>
      </Titulo>
      {children && <Acciones>{children}</Acciones>}
    </Barra>
  );
};

EncabezadoPagina.propTypes = {
  titulo: PropTypes.string.isRequired,
  children: PropTypes.node,
};

export default EncabezadoPagina;
