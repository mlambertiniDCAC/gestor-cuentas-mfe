import PropTypes from "prop-types";
import styled from "styled-components";
import { useDispatch } from "react-redux";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";
import { logout } from "src/features/auth/authSlice";
import { fetchSujetos } from "../store/onboardingActions";
import { mensajeDeEstado } from "../lib/estados";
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

const Actions = styled.div`
  display: flex;
  gap: 12px;
`;

const AltaEstadoPage = ({ estado }) => {
  const dispatch = useDispatch();

  return (
    <Wrapper>
      <Typography variant="h3" textAlign="center">
        Tu cuenta todavía está en proceso de alta
      </Typography>
      <Typography variant="regular" textAlign="center">
        {mensajeDeEstado(estado)}
      </Typography>
      <IdentidadCard />
      <Actions>
        <Button
          tone="brand"
          role="secondary"
          type="button"
          onClick={() => dispatch(fetchSujetos())}
        >
          Actualizar estado
        </Button>
        <Button
          tone="neutral"
          role="secondary"
          type="button"
          onClick={() => dispatch(logout())}
        >
          Cerrar sesión
        </Button>
      </Actions>
    </Wrapper>
  );
};

AltaEstadoPage.propTypes = {
  estado: PropTypes.string,
};

export default AltaEstadoPage;
