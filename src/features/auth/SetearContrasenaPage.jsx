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
  reenviarLinkDeContrasena,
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
  mail: Yup.string().email("Mail inválido").required("Ingresá tu mail"),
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

const esquemaDelReenvio = Yup.object({
  mail: Yup.string().email("Mail inválido").required("Ingresá tu mail"),
});

const PedirOtroLink = ({ mensaje }) => {
  const dispatch = useDispatch();
  const { reenvioEnviado } = useSelector((state) => state.auth);

  if (reenvioEnviado) {
    return (
      <InfoMessage
        variant="info"
        message="Si ese mail tiene una cuenta pendiente, te llega un link nuevo en unos minutos."
      />
    );
  }

  return (
    <>
      <InfoMessage variant="danger" message={mensaje} />
      <Typography variant="small">
        Los links se usan una sola vez y vencen. Dejanos tu mail y te mandamos
        uno nuevo.
      </Typography>
      <Formik
        initialValues={{ mail: "" }}
        validationSchema={esquemaDelReenvio}
        onSubmit={({ mail }) => dispatch(reenviarLinkDeContrasena(mail.trim()))}
      >
        {({ values, errors, touched, setFieldValue, handleSubmit }) => (
          <Formulario onSubmit={handleSubmit} noValidate>
            <Campos>
              <InputForm
                type="text"
                name="mail"
                label="Mail"
                placeholder="tu@mail.com"
                value={values.mail}
                enabledBorder
                onChange={(campo, valor) => setFieldValue(campo, valor)}
                error={touched.mail ? errors.mail : undefined}
              />
            </Campos>
            <Actions>
              <Button tone="brand" role="primary" type="submit">
                Mandame otro link
              </Button>
            </Actions>
          </Formulario>
        )}
      </Formik>
    </>
  );
};

PedirOtroLink.propTypes = {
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

        {sinLink && (
          <PedirOtroLink mensaje="Este link está incompleto. Pedí uno nuevo." />
        )}

        {tokenDeContrasena === null && <Skeleton width="100%" height="180px" />}

        {!sinLink && linkStatus === "loading" && (
          <Skeleton width="100%" height="180px" />
        )}

        {!sinLink && linkStatus === "invalido" && (
          <PedirOtroLink
            mensaje={linkError ?? "Este link ya no sirve. Pedí uno nuevo."}
          />
        )}

        {!sinLink && linkStatus === "valido" && (
          <>
            <Typography variant="small">
              Es la contraseña con la que vas a entrar a esta plataforma. No
              reuses la de otro servicio.
            </Typography>
            <Formik
              initialValues={{ mail: "", password: "", repetir: "" }}
              validationSchema={validationSchema}
              onSubmit={({ mail, password }) =>
                dispatch(
                  setearContrasena({
                    token: tokenDeContrasena,
                    mail: mail.trim(),
                    password,
                  })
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
                      type="text"
                      name="mail"
                      label="Mail"
                      placeholder="tu@mail.com"
                      value={values.mail}
                      enabledBorder
                      onChange={(campo, valor) => setFieldValue(campo, valor)}
                      error={touched.mail ? errors.mail : undefined}
                    />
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
