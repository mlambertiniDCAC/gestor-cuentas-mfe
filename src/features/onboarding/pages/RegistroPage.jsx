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
import { registrar } from "../store/onboardingActions";
import { esCuitValido, refExternaDeCuit } from "../lib/refExterna";
import { Actions, Campos, Card, Wrapper } from "../components/FormCard";

const validationSchema = Yup.object({
  mail: Yup.string().email("Mail inválido").required("Ingresá tu mail"),
  nombre: Yup.string().trim().required("Ingresá tu nombre"),
  apellido: Yup.string().trim().required("Ingresá tu apellido"),
  cuit: Yup.string()
    .required("Ingresá tu CUIT o CUIL")
    .test("cuit", "El CUIT o CUIL no es válido", esCuitValido),
});

const CAMPOS = [
  { name: "mail", label: "Mail", type: "text", placeholder: "tu@mail.com" },
  { name: "nombre", label: "Nombre", type: "text", placeholder: "Ana" },
  { name: "apellido", label: "Apellido", type: "text", placeholder: "Pérez" },
  {
    name: "cuit",
    label: "CUIT o CUIL",
    type: "text",
    placeholder: "20-12345678-9",
  },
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
        {({ values, errors, touched, setFieldValue, handleSubmit }) => (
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
            <Campos>
              {CAMPOS.map(({ name, label, type, placeholder }) => (
                <InputForm
                  key={name}
                  type={type}
                  name={name}
                  label={label}
                  placeholder={placeholder}
                  value={values[name]}
                  enabledBorder
                  onChange={(campo, valor) => setFieldValue(campo, valor)}
                  error={touched[name] ? errors[name] : undefined}
                />
              ))}
            </Campos>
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
