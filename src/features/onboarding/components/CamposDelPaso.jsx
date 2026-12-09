import { useState } from "react";
import PropTypes from "prop-types";
import { InputForm } from "src/components/Form/InputForm";
import { Checkbox } from "src/components/Form/Checkbox";
import { InputRadioCardGroup } from "src/components/Form/InputRadioCardGroup";
import { FormSection, FormSections } from "src/components/Form/FormSection";
import { etiquetaDe, tipoDeCampo } from "../lib/etiquetas";
import ConfirmarRegulacionModal from "./ConfirmarRegulacionModal";
import {
  CAMPOS_DE_REGULACION,
  CAMPOS_EN_CARDS,
  CAMPOS_SIN_SECCION,
  CONFIRMACION_DE_REGULACION,
  DETALLE_DE_REGULACION,
  OCUPACION_CAMPO,
  OCUPACION_OTRA,
  OCUPACION_OTRO_CAMPO,
  OPCIONES_SI_NO,
  TITULO_DE_REGULACIONES,
  necesitaConfirmacion,
  opcionesEnCards,
  pideLaOtraOcupacion,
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
      maxCharacters={campo.max_length}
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

const Regulaciones = ({ campos, valores, onChange }) => {
  const [aConfirmar, setAConfirmar] = useState(null);

  const elegir = (campo, valor) => {
    if (necesitaConfirmacion(campo, valor)) {
      setAConfirmar({ campo, valor });
      return;
    }
    onChange(campo, valor);
  };

  return (
    <>
      {CAMPOS_DE_REGULACION.filter((campo) => campos[campo]).map((campo) => (
        <InputForm
          key={campo}
          type="options"
          name={campo}
          label={DETALLE_DE_REGULACION[campo]?.label ?? etiquetaDe(campo)}
          description={DETALLE_DE_REGULACION[campo]?.description}
          options={OPCIONES_SI_NO}
          value={valores[campo] ?? null}
          onChange={elegir}
        />
      ))}
      <ConfirmarRegulacionModal
        open={Boolean(aConfirmar)}
        question={
          aConfirmar ? CONFIRMACION_DE_REGULACION[aConfirmar.campo] : null
        }
        onConfirm={() => {
          if (aConfirmar) onChange(aConfirmar.campo, aConfirmar.valor);
          setAConfirmar(null);
        }}
        onCancel={() => setAConfirmar(null)}
      />
    </>
  );
};

Regulaciones.propTypes = {
  campos: PropTypes.object.isRequired,
  valores: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
};

const CamposDelPaso = ({ campos, valores, onChange }) => {
  const nombres = Object.keys(campos);
  const hayRegulaciones = CAMPOS_DE_REGULACION.every((campo) =>
    nombres.includes(campo)
  );
  const sueltos = (
    hayRegulaciones
      ? nombres.filter((nombre) => !CAMPOS_DE_REGULACION.includes(nombre))
      : nombres
  ).filter(
    (nombre) => nombre !== OCUPACION_OTRO_CAMPO || pideLaOtraOcupacion(valores)
  );

  const dejaVacioElTextoLibre = (nombre, valor) =>
    nombre === OCUPACION_CAMPO &&
    valor !== OCUPACION_OTRA &&
    Boolean(campos[OCUPACION_OTRO_CAMPO]);

  const alCambiar = (nombre, valor) => {
    onChange(nombre, valor);
    if (dejaVacioElTextoLibre(nombre, valor))
      onChange(OCUPACION_OTRO_CAMPO, "");
  };

  return (
    <FormSections $gap={24}>
      {sueltos.map((nombre) => {
        const control = (
          <Control
            nombre={nombre}
            campo={campos[nombre]}
            valor={valores[nombre]}
            onChange={alCambiar}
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
          <Regulaciones campos={campos} valores={valores} onChange={onChange} />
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
