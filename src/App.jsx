import { useEffect } from "react";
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
import OnboardingPendingPage from "./features/auth/OnboardingPendingPage";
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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Main>
  </>
);

const SesionContent = () => {
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.onboarding);
  const puedeOperar = useSelector(selectPuedeOperar);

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

  return puedeOperar ? <AuthenticatedApp /> : <OnboardingPendingPage />;
};

const App = () => {
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    ensureFonts();
  }, []);

  return (
    <ThemeProvider theme={lightTheme}>
      {token ? <SesionContent /> : <LoginPage />}
    </ThemeProvider>
  );
};

export default App;
