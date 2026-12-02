import PropTypes from "prop-types";
import { InputForm } from "src/components/Form/InputForm";
import { etiquetaDe, tipoDeCampo } from "../lib/etiquetas";

const esBooleano = (tipo) => tipo === "toggle";

/** InputSelect trabaja con `{ value, label }`, no con el valor pelado. */
const opcionDe = (campo, valor) =>
  campo.options?.find((opcion) => opcion.value === valor) ?? null;

const CamposDelPaso = ({ campos, valores, onChange }) =>
  Object.entries(campos).map(([nombre, campo]) => {
    const tipo = tipoDeCampo(campo.input_type);
    const valor = valores[nombre];

    return (
      <InputForm
        key={nombre}
        type={tipo}
        name={nombre}
        label={etiquetaDe(nombre)}
        options={campo.options ?? []}
        value={
          tipo === "select"
            ? opcionDe(campo, valor)
            : esBooleano(tipo)
              ? Boolean(valor)
              : (valor ?? "")
        }
        enabledBorder
        onChange={(campoNombre, nuevo) =>
          onChange(
            campoNombre,
            tipo === "select" ? (nuevo?.value ?? "") : nuevo
          )
        }
      />
    );
  });

CamposDelPaso.propTypes = {
  campos: PropTypes.object.isRequired,
  valores: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
};

export default CamposDelPaso;
