import PropTypes from "prop-types";
import styled from "styled-components";
import { hasta } from "src/assets/breakpoints";
import { useDispatch, useSelector } from "react-redux";
import { Formik } from "formik";
import * as Yup from "yup";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";
import { InfoMessage } from "src/components/common/InfoMessage";
import Marca from "src/components/Marca";
import VolverLink from "src/components/VolverLink";
import { login } from "./authSlice";

const Wrapper = styled.div`
  display: flex;
  min-height: 80vh;
  align-items: center;
  justify-content: center;
  padding: 24px;

  ${hasta("mobile")} {
    align-items: flex-start;
    padding: 16px;
  }
`;

const Card = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 360px;
  padding: 32px;

  ${hasta("mobile")} {
    padding: 24px 20px;
  }
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.neutral[0]};
  border: 1px solid ${({ theme }) => theme.colors.neutral[200]};

  input {
    height: 40px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid ${({ theme }) => theme.colors.neutral[300]};
    background: ${({ theme }) => theme.colors.neutral[0]};
    color: ${({ theme }) => theme.colors.neutral[800]};
  }
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const lightError = "#c0392b";

const validationSchema = Yup.object({
  mail: Yup.string().email("Mail inválido").required("Ingresá tu mail"),
  password: Yup.string().required("Ingresá tu contraseña"),
});

const LoginPage = ({ onRegistrar, onVolver }) => {
  const dispatch = useDispatch();
  const { status, error, needsOnboarding } = useSelector((state) => state.auth);

  return (
    <Wrapper>
      <Formik
        initialValues={{ mail: "", password: "" }}
        validationSchema={validationSchema}
        onSubmit={(values) => dispatch(login(values))}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          handleBlur,
          handleSubmit,
        }) => (
          <Card onSubmit={handleSubmit} noValidate>
            {onVolver && <VolverLink onClick={onVolver} />}
            <Marca />
            <Typography variant="h5" fontWeight="bold">
              Ingresá a tu cuenta
            </Typography>
            <Field>
              <Typography variant="small">Mail</Typography>
              <input
                aria-label="Mail"
                type="email"
                name="mail"
                value={values.mail}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {touched.mail && errors.mail && (
                <Typography variant="small" color={lightError}>
                  {errors.mail}
                </Typography>
              )}
            </Field>
            <Field>
              <Typography variant="small">Contraseña</Typography>
              <input
                aria-label="Contraseña"
                type="password"
                name="password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {touched.password && errors.password && (
                <Typography variant="small" color={lightError}>
                  {errors.password}
                </Typography>
              )}
            </Field>
            {error && <InfoMessage variant="danger" message={error} />}
            <Button
              tone="brand"
              role="primary"
              type="submit"
              loading={status === "loading"}
              disabled={status === "loading"}
            >
              Ingresar
            </Button>
            <Button
              tone={needsOnboarding ? "brand" : "neutral"}
              role="secondary"
              type="button"
              onClick={onRegistrar}
            >
              {needsOnboarding
                ? "Crear mi cuenta PSP"
                : "Quiero crear mi cuenta"}
            </Button>
          </Card>
        )}
      </Formik>
    </Wrapper>
  );
};

LoginPage.propTypes = {
  onRegistrar: PropTypes.func.isRequired,
  onVolver: PropTypes.func,
};

export default LoginPage;
