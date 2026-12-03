import PropTypes from "prop-types";
import styled from "styled-components";
import { useDispatch } from "react-redux";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";
import { logout } from "src/features/auth/authSlice";
import { mensajeDeEstado, tituloDeEstado } from "../lib/estados";
import IdentidadCard from "../components/IdentidadCard";

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  min-height: 80vh;
  padding: 24px;
  text-align: center;
`;

const AltaEstadoPage = ({ estado }) => {
  const dispatch = useDispatch();

  return (
    <Wrapper>
      <Typography variant="h3" textAlign="center">
        {tituloDeEstado(estado)}
      </Typography>
      <Typography variant="regular" textAlign="center">
        {mensajeDeEstado(estado)}
      </Typography>
      <IdentidadCard />
      <Button
        tone="brand"
        role="primary"
        type="button"
        onClick={() => dispatch(logout())}
      >
        Volver al inicio
      </Button>
    </Wrapper>
  );
};

AltaEstadoPage.propTypes = {
  estado: PropTypes.string,
};

export default AltaEstadoPage;
