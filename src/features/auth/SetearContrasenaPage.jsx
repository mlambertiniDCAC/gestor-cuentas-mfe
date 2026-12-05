import { useEffect } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Formik } from "formik";
import * as Yup from "yup";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";
import { InputForm } from "src/components/Form/InputForm";
import { InfoMessage } from "src/components/common/InfoMessage";
import Skeleton from "src/components/common/Skeleton";
import Marca from "src/components/Marca";
import {
  Actions,
  Campos,
  Card,
  Wrapper,
} from "src/features/onboarding/components/FormCard";
import {
  guardarTokenDeContrasena,
  setearContrasena,
  verificarLinkDeContrasena,
} from "./authSlice";

const Formulario = styled.form`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

export const LARGO_MINIMO = 8;

const validationSchema = Yup.object({
  password: Yup.string()
    .min(LARGO_MINIMO, `Al menos ${LARGO_MINIMO} caracteres`)
    .required("Elegí una contraseña"),
  repetir: Yup.string()
    .oneOf([Yup.ref("password")], "Las contraseñas no coinciden")
    .required("Repetí la contraseña"),
});

const tomarTokenDeLaUrl = () => {
  const token = new URLSearchParams(window.location.search).get("token");
  if (token) {
    window.history.replaceState({}, "", window.location.pathname);
  }
  return token ?? "";
};

const LinkQueNoSirve = ({ mensaje }) => (
  <>
    <InfoMessage variant="danger" message={mensaje} />
    <Typography variant="small">
      Los links se usan una sola vez y vencen. Escribinos a De Campo A Campo y
      te mandamos uno nuevo.
    </Typography>
  </>
);

LinkQueNoSirve.propTypes = {
  mensaje: PropTypes.string.isRequired,
};

const SetearContrasenaPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    linkStatus,
    linkError,
    setearStatus,
    setearError,
    tokenDeContrasena,
  } = useSelector((state) => state.auth);

  useEffect(() => {
    if (tokenDeContrasena !== null) return;
    const token = tomarTokenDeLaUrl();
    dispatch(guardarTokenDeContrasena(token));
    if (token) {
      dispatch(verificarLinkDeContrasena(token));
    }
  }, [dispatch, tokenDeContrasena]);

  const sinLink = tokenDeContrasena === "";

  return (
    <Wrapper>
      <Card as="div">
        <Marca />
        <Typography variant="h5" fontWeight="bold">
          Creá tu contraseña
        </Typography>

        {sinLink && <LinkQueNoSirve mensaje="Este link está incompleto." />}

        {tokenDeContrasena === null && <Skeleton width="100%" height="180px" />}

        {!sinLink && linkStatus === "loading" && (
          <Skeleton width="100%" height="180px" />
        )}

        {!sinLink && linkStatus === "invalido" && (
          <LinkQueNoSirve mensaje={linkError ?? "Este link ya no sirve."} />
        )}

        {!sinLink && linkStatus === "valido" && (
          <>
            <Typography variant="small">
              Es la contraseña con la que vas a entrar a esta plataforma. No
              reuses la de otro servicio.
            </Typography>
            <Formik
              initialValues={{ password: "", repetir: "" }}
              validationSchema={validationSchema}
              onSubmit={({ password }) =>
                dispatch(
                  setearContrasena({ token: tokenDeContrasena, password })
                )
                  .unwrap()
                  .then(() => navigate("/", { replace: true }))
                  .catch(() => null)
              }
            >
              {({ values, errors, touched, setFieldValue, handleSubmit }) => (
                <Formulario onSubmit={handleSubmit} noValidate>
                  <Campos>
                    <InputForm
                      type="password"
                      name="password"
                      label="Contraseña nueva"
                      placeholder="Al menos 8 caracteres"
                      value={values.password}
                      enabledBorder
                      onChange={(campo, valor) => setFieldValue(campo, valor)}
                      error={touched.password ? errors.password : undefined}
                    />
                    <InputForm
                      type="password"
                      name="repetir"
                      label="Repetir contraseña"
                      placeholder="La misma otra vez"
                      value={values.repetir}
                      enabledBorder
                      onChange={(campo, valor) => setFieldValue(campo, valor)}
                      error={touched.repetir ? errors.repetir : undefined}
                    />
                  </Campos>
                  {setearError && (
                    <InfoMessage variant="danger" message={setearError} />
                  )}
                  <Actions>
                    <Button
                      tone="brand"
                      role="primary"
                      type="submit"
                      loading={setearStatus === "loading"}
                      disabled={setearStatus === "loading"}
                    >
                      Crear mi contraseña
                    </Button>
                  </Actions>
                </Formulario>
              )}
            </Formik>
          </>
        )}
      </Card>
    </Wrapper>
  );
};

export default SetearContrasenaPage;
