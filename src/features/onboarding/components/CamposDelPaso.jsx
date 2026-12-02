import PropTypes from "prop-types";
import { Typography } from "src/components/Typography";
import { etiquetaDe } from "../lib/etiquetas";
import { CheckField, Field } from "./FormCard";

const esBooleano = (inputType) =>
  inputType === "toggle" || inputType === "checkbox";

const CampoBooleano = ({ nombre, valor, onChange }) => (
  <CheckField>
    <input
      aria-label={etiquetaDe(nombre)}
      type="checkbox"
      name={nombre}
      checked={Boolean(valor)}
      onChange={(event) => onChange(nombre, event.target.checked)}
    />
    <Typography variant="small">{etiquetaDe(nombre)}</Typography>
  </CheckField>
);

CampoBooleano.propTypes = {
  nombre: PropTypes.string.isRequired,
  valor: PropTypes.bool,
  onChange: PropTypes.func.isRequired,
};

const CampoConOpciones = ({ nombre, campo, valor, onChange }) => (
  <Field>
    <Typography variant="small">{etiquetaDe(nombre)}</Typography>
    <select
      aria-label={etiquetaDe(nombre)}
      name={nombre}
      value={valor ?? ""}
      onChange={(event) => onChange(nombre, event.target.value)}
    >
      <option value="">Elegí una opción</option>
      {campo.options.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  </Field>
);

CampoConOpciones.propTypes = {
  nombre: PropTypes.string.isRequired,
  campo: PropTypes.object.isRequired,
  valor: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};

const CamposDelPaso = ({ campos, valores, onChange }) =>
  Object.entries(campos).map(([nombre, campo]) =>
    esBooleano(campo.input_type) ? (
      <CampoBooleano
        key={nombre}
        nombre={nombre}
        valor={valores[nombre]}
        onChange={onChange}
      />
    ) : (
      <CampoConOpciones
        key={nombre}
        nombre={nombre}
        campo={{ options: campo.options ?? [] }}
        valor={valores[nombre]}
        onChange={onChange}
      />
    )
  );

CamposDelPaso.propTypes = {
  campos: PropTypes.object.isRequired,
  valores: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
};

export default CamposDelPaso;
