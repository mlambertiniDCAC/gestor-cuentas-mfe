import styled from "styled-components";
import { useDispatch } from "react-redux";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";
import { logout } from "src/features/auth/authSlice";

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

const SesionSinPromoverPage = () => {
  const dispatch = useDispatch();

  return (
    <Wrapper>
      <Typography variant="h3" textAlign="center">
        Tu cuenta fue aprobada
      </Typography>
      <Typography variant="regular" textAlign="center">
        Para empezar a operar tenés que volver a entrar.
      </Typography>
      <Button
        tone="brand"
        role="primary"
        type="button"
        onClick={() => dispatch(logout())}
      >
        Volver a entrar
      </Button>
    </Wrapper>
  );
};

export default SesionSinPromoverPage;
