import { useEffect, useState } from "react";
import styled, { ThemeProvider } from "styled-components";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import { hasta } from "./assets/breakpoints";
import { lightTheme } from "./assets/themes";
import { ensureFonts } from "./lib/ensureFonts";
import Sidebar from "./components/Layout/Sidebar";
import Skeleton from "./components/common/Skeleton";
import { InfoMessage } from "./components/common/InfoMessage";
import { Button } from "./components/Button";
import LoginPage from "./features/auth/LoginPage";
import RegistroPage from "./features/onboarding/pages/RegistroPage";
import LandingPage from "./features/landing/pages/LandingPage";
import AltaContainer from "./features/onboarding/pages/AltaContainer";
import SesionSinPromoverPage from "./features/onboarding/pages/SesionSinPromoverPage";
import Home from "./features/account/pages/Home";
import Payments from "./features/payments/pages/Payments";
import { fetchSujetos } from "./features/onboarding/store/onboardingActions";
import { selectPuedeOperar } from "./features/onboarding/store/onboardingSlice";

const Fondo = styled.div`
  display: flex;
  align-items: flex-start;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.neutral[0]};
`;

const Contenido = styled.div`
  flex: 1;
  min-width: 0;
`;

const Main = styled.main`
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 1180px;
  margin: 0 auto;
  padding: 24px;

  ${hasta("mobile")} {
    padding: 16px;
  }
`;

const Centered = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px;
`;

const AuthenticatedApp = () => (
  <Fondo>
    <Sidebar />
    <Contenido>
      <Main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pagos" element={<Payments />} />
          <Route path="/alta" element={<AltaContainer />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Main>
    </Contenido>
  </Fondo>
);

const SesionContent = () => {
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.onboarding);
  const puedeOperar = useSelector(selectPuedeOperar);
  const sesionEnOnboarding = useSelector(
    (state) => state.auth.sesionEnOnboarding
  );

  useEffect(() => {
    if (status === "idle") dispatch(fetchSujetos());
  }, [dispatch, status]);

  if (status === "idle" || status === "loading") {
    return (
      <Main>
        <Skeleton width="100%" height="240px" />
      </Main>
    );
  }

  if (status === "failed") {
    return (
      <Centered>
        <InfoMessage variant="danger" message={error} />
        <Button
          tone="brand"
          role="secondary"
          type="button"
          onClick={() => dispatch(fetchSujetos())}
        >
          Reintentar
        </Button>
      </Centered>
    );
  }

  if (!puedeOperar) return <AltaContainer />;
  if (sesionEnOnboarding) return <SesionSinPromoverPage />;
  return <AuthenticatedApp />;
};

const SinSesion = () => {
  const [vista, setVista] = useState("landing");

  if (vista === "registro") {
    return (
      <RegistroPage
        onIrALogin={() => setVista("login")}
        onVolver={() => setVista("landing")}
      />
    );
  }
  if (vista === "login") {
    return (
      <LoginPage
        onRegistrar={() => setVista("registro")}
        onVolver={() => setVista("landing")}
      />
    );
  }
  return (
    <LandingPage
      onIngresar={() => setVista("login")}
      onRegistrarme={() => setVista("registro")}
    />
  );
};

const App = () => {
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    ensureFonts();
  }, []);

  return (
    <ThemeProvider theme={lightTheme}>
      {token ? <SesionContent /> : <SinSesion />}
    </ThemeProvider>
  );
};

export default App;
