import { useEffect, useState } from "react";
import styled, { ThemeProvider } from "styled-components";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import { lightTheme } from "./assets/themes";
import { ensureFonts } from "./lib/ensureFonts";
import Header from "./components/Layout/Header";
import Skeleton from "./components/common/Skeleton";
import { InfoMessage } from "./components/common/InfoMessage";
import { Button } from "./components/Button";
import LoginPage from "./features/auth/LoginPage";
import RegistroPage from "./features/onboarding/pages/RegistroPage";
import AltaContainer from "./features/onboarding/pages/AltaContainer";
import SesionSinPromoverPage from "./features/onboarding/pages/SesionSinPromoverPage";
import Home from "./features/account/pages/Home";
import Payments from "./features/payments/pages/Payments";
import { fetchSujetos } from "./features/onboarding/store/onboardingActions";
import { selectPuedeOperar } from "./features/onboarding/store/onboardingSlice";

const Main = styled.main`
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 960px;
  margin: 0 auto;
  padding: 24px;
`;

const Centered = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px;
`;

const AuthenticatedApp = () => (
  <>
    <Header />
    <Main>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/pagos" element={<Payments />} />
        <Route path="/alta" element={<AltaContainer />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Main>
  </>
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

const App = () => {
  const token = useSelector((state) => state.auth.token);
  const [registrando, setRegistrando] = useState(false);

  useEffect(() => {
    ensureFonts();
  }, []);

  let content = <SesionContent />;
  if (!token) {
    content = registrando ? (
      <RegistroPage onVolver={() => setRegistrando(false)} />
    ) : (
      <LoginPage onRegistrar={() => setRegistrando(true)} />
    );
  }

  return <ThemeProvider theme={lightTheme}>{content}</ThemeProvider>;
};

export default App;
