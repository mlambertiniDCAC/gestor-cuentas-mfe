import { useState } from "react";
import PropTypes from "prop-types";
import { InputForm } from "src/components/Form/InputForm";
import { Checkbox } from "src/components/Form/Checkbox";
import { InputRadioCardGroup } from "src/components/Form/InputRadioCardGroup";
import { InputCheckboxCardGroup } from "src/components/Form/InputCheckboxCardGroup";
import { FormSection, FormSections } from "src/components/Form/FormSection";
import { etiquetaDe, tipoDeCampo } from "../lib/etiquetas";
import ConfirmarRegulacionModal from "./ConfirmarRegulacionModal";
import {
  CAMPOS_DE_REGULACION,
  CAMPOS_EN_CARDS,
  CAMPOS_SIN_SECCION,
  CONFIRMACION_DE_REGULACION,
  OPCIONES_DE_REGULACION,
  TITULO_DE_REGULACIONES,
  alternarRegulacion,
  opcionesEnCards,
  regulacionAConfirmar,
  regulacionesAValores,
  valoresARegulaciones,
} from "../lib/presentacion";

const esBooleano = (tipo) => tipo === "toggle";

/** InputSelect trabaja con `{ value, label }`, no con el valor pelado. */
const opcionDe = (campo, valor) =>
  campo.options?.find((opcion) => opcion.value === valor) ?? null;

const Control = ({ nombre, campo, valor, onChange }) => {
  if (CAMPOS_SIN_SECCION.includes(nombre)) {
    return (
      <Checkbox
        name={nombre}
        checked={Boolean(valor)}
        label={etiquetaDe(nombre)}
        onChange={onChange}
      />
    );
  }

  if (CAMPOS_EN_CARDS.includes(nombre)) {
    return (
      <InputRadioCardGroup
        name={nombre}
        options={opcionesEnCards(nombre, campo.options)}
        value={valor ?? ""}
        onChange={onChange}
      />
    );
  }

  const tipo = tipoDeCampo(campo.input_type);

  return (
    <InputForm
      type={tipo}
      name={nombre}
      placeholder={tipo === "select" ? "Seleccionar" : undefined}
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
        onChange(campoNombre, tipo === "select" ? (nuevo?.value ?? "") : nuevo)
      }
    />
  );
};

Control.propTypes = {
  nombre: PropTypes.string.isRequired,
  campo: PropTypes.object.isRequired,
  valor: PropTypes.any,
  onChange: PropTypes.func.isRequired,
};

const Regulaciones = ({ valores, onChange }) => {
  const [aConfirmar, setAConfirmar] = useState(null);
  const elegidas = valoresARegulaciones(valores);

  const aplicar = (siguientes) => {
    const valoresNuevos = regulacionesAValores(
      alternarRegulacion(elegidas, siguientes)
    );
    CAMPOS_DE_REGULACION.forEach((campo) =>
      onChange(campo, valoresNuevos[campo])
    );
  };

  const alCambiar = (_nombre, siguientes) => {
    const pendiente = regulacionAConfirmar(elegidas, siguientes);
    if (pendiente) {
      setAConfirmar({ regulacion: pendiente, siguientes });
      return;
    }
    aplicar(siguientes);
  };

  return (
    <>
      <InputCheckboxCardGroup
        name="regulaciones"
        options={OPCIONES_DE_REGULACION}
        value={elegidas}
        onChange={alCambiar}
      />
      <ConfirmarRegulacionModal
        open={Boolean(aConfirmar)}
        question={
          aConfirmar ? CONFIRMACION_DE_REGULACION[aConfirmar.regulacion] : null
        }
        onConfirm={() => {
          if (aConfirmar) aplicar(aConfirmar.siguientes);
          setAConfirmar(null);
        }}
        onCancel={() => setAConfirmar(null)}
      />
    </>
  );
};

Regulaciones.propTypes = {
  valores: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
};

const CamposDelPaso = ({ campos, valores, onChange }) => {
  const nombres = Object.keys(campos);
  const hayRegulaciones = CAMPOS_DE_REGULACION.every((campo) =>
    nombres.includes(campo)
  );
  const sueltos = hayRegulaciones
    ? nombres.filter((nombre) => !CAMPOS_DE_REGULACION.includes(nombre))
    : nombres;

  return (
    <FormSections $gap={24}>
      {sueltos.map((nombre) => {
        const control = (
          <Control
            nombre={nombre}
            campo={campos[nombre]}
            valor={valores[nombre]}
            onChange={onChange}
          />
        );
        if (CAMPOS_SIN_SECCION.includes(nombre))
          return <div key={nombre}>{control}</div>;
        return (
          <FormSection key={nombre} title={etiquetaDe(nombre)}>
            {control}
          </FormSection>
        );
      })}
      {hayRegulaciones && (
        <FormSection title={TITULO_DE_REGULACIONES}>
          <Regulaciones valores={valores} onChange={onChange} />
        </FormSection>
      )}
    </FormSections>
  );
};

CamposDelPaso.propTypes = {
  campos: PropTypes.object.isRequired,
  valores: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
};

export default CamposDelPaso;
