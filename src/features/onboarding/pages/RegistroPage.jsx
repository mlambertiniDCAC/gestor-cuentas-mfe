import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { Formik } from "formik";
import * as Yup from "yup";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";
import { InfoMessage } from "src/components/common/InfoMessage";
import Marca from "src/components/Marca";
import VolverLink from "src/components/VolverLink";
import { registrar } from "../store/onboardingActions";
import { esCuitValido, refExternaDeCuit } from "../lib/refExterna";
import {
  Actions,
  Card,
  ERROR_COLOR,
  Field,
  Wrapper,
} from "../components/FormCard";

const validationSchema = Yup.object({
  mail: Yup.string().email("Mail inválido").required("Ingresá tu mail"),
  nombre: Yup.string().trim().required("Ingresá tu nombre"),
  apellido: Yup.string().trim().required("Ingresá tu apellido"),
  cuit: Yup.string()
    .required("Ingresá tu CUIT o CUIL")
    .test("cuit", "El CUIT o CUIL no es válido", esCuitValido),
});

const CAMPOS = [
  { name: "mail", label: "Mail", type: "email" },
  { name: "nombre", label: "Nombre", type: "text" },
  { name: "apellido", label: "Apellido", type: "text" },
  { name: "cuit", label: "CUIT o CUIL", type: "text" },
];

const RegistroPage = ({ onIrALogin, onVolver }) => {
  const dispatch = useDispatch();
  const { registroStatus, registroError } = useSelector(
    (state) => state.onboarding
  );

  return (
    <Wrapper>
      <Formik
        initialValues={{ mail: "", nombre: "", apellido: "", cuit: "" }}
        validationSchema={validationSchema}
        onSubmit={({ mail, nombre, apellido, cuit }) =>
          dispatch(
            registrar({
              mail: mail.trim(),
              nombre: nombre.trim(),
              apellido: apellido.trim(),
              sujetoId: refExternaDeCuit(cuit),
            })
          )
        }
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
              Creá tu cuenta
            </Typography>
            <Typography variant="small">
              Con estos datos abrimos tu alta. Después vas a poder cargar el
              resto y validar tu identidad.
            </Typography>
            {CAMPOS.map(({ name, label, type }) => (
              <Field key={name}>
                <Typography variant="small">{label}</Typography>
                <input
                  aria-label={label}
                  type={type}
                  name={name}
                  value={values[name]}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {touched[name] && errors[name] && (
                  <Typography variant="small" color={ERROR_COLOR}>
                    {errors[name]}
                  </Typography>
                )}
              </Field>
            ))}
            {registroError && (
              <InfoMessage variant="danger" message={registroError} />
            )}
            <Actions>
              <Button
                tone="brand"
                role="primary"
                type="submit"
                loading={registroStatus === "loading"}
                disabled={registroStatus === "loading"}
              >
                Crear mi cuenta
              </Button>
              <Button
                tone="neutral"
                role="secondary"
                type="button"
                onClick={onIrALogin}
              >
                Ya tengo cuenta
              </Button>
            </Actions>
          </Card>
        )}
      </Formik>
    </Wrapper>
  );
};

RegistroPage.propTypes = {
  onIrALogin: PropTypes.func.isRequired,
  onVolver: PropTypes.func,
};

export default RegistroPage;
