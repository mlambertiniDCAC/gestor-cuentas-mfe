import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { Formik } from "formik";
import * as Yup from "yup";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";
import { InputForm } from "src/components/Form/InputForm";
import { InfoMessage } from "src/components/common/InfoMessage";
import Marca from "src/components/Marca";
import VolverLink from "src/components/VolverLink";
import {
  Actions,
  Campos,
  Card,
  Wrapper,
} from "src/features/onboarding/components/FormCard";
import { login, reenviarLinkDeContrasena } from "./authSlice";

const validationSchema = Yup.object({
  mail: Yup.string().email("Mail inválido").required("Ingresá tu mail"),
  password: Yup.string().required("Ingresá tu contraseña"),
});

const LoginPage = ({ onRegistrar, onVolver }) => {
  const dispatch = useDispatch();
  const {
    status,
    error,
    needsOnboarding,
    contrasenaPendiente,
    reenvioEnviado,
  } = useSelector((state) => state.auth);

  return (
    <Wrapper>
      <Formik
        initialValues={{ mail: "", password: "" }}
        validationSchema={validationSchema}
        onSubmit={(values) => dispatch(login(values))}
      >
        {({ values, errors, touched, setFieldValue, handleSubmit }) => (
          <Card onSubmit={handleSubmit} noValidate>
            {onVolver && <VolverLink onClick={onVolver} />}
            <Marca />
            <Typography variant="h5" fontWeight="bold">
              Ingresá a tu cuenta
            </Typography>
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
                label="Contraseña"
                placeholder="Tu contraseña"
                value={values.password}
                enabledBorder
                onChange={(campo, valor) => setFieldValue(campo, valor)}
                error={touched.password ? errors.password : undefined}
              />
            </Campos>
            {error && <InfoMessage variant="danger" message={error} />}
            {contrasenaPendiente &&
              (reenvioEnviado ? (
                <InfoMessage
                  variant="info"
                  message="Si ese mail tiene una cuenta pendiente, te llega un link nuevo en unos minutos."
                />
              ) : (
                <Button
                  tone="brand"
                  role="secondary"
                  type="button"
                  disabled={!values.mail.trim()}
                  onClick={() =>
                    dispatch(reenviarLinkDeContrasena(values.mail.trim()))
                  }
                >
                  Reenviarme el link
                </Button>
              ))}
            <Actions>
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
            </Actions>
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
