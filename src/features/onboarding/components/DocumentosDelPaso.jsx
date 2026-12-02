import PropTypes from "prop-types";
import styled from "styled-components";
import { FormSection, FormSections } from "src/components/Form/FormSection";
import { InputFile } from "src/components/Form/InputFile/InputFile";
import { documentosDe } from "../lib/documentos";

const Lista = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
`;

/**
 * Lo ya subido al draft no vuelve como `File`: el InputFile acepta un objeto
 * con `name` y lo muestra como adjunto.
 */
const adjuntoCargado = (label) => ({ name: `${label} (ya cargado)` });

const ListaDocumentos = ({
  documentos,
  archivos,
  cargados,
  omitidos,
  obligatorio,
  onArchivo,
  onOmitir,
}) => (
  <Lista>
    {documentos.map(({ value, label }) => (
      <InputFile
        key={value}
        title={obligatorio ? `${label} *` : label}
        value={
          archivos[value] ??
          (cargados.includes(value) ? adjuntoCargado(label) : null)
        }
        allowSkip={obligatorio}
        skipped={Boolean(omitidos[value])}
        skipReason={omitidos[value]?.motivo ?? ""}
        onSubmit={(file) => onArchivo(value, file)}
        onSkipChange={(omitido, motivo) => onOmitir(value, omitido, motivo)}
      />
    ))}
  </Lista>
);

ListaDocumentos.propTypes = {
  documentos: PropTypes.array.isRequired,
  archivos: PropTypes.object.isRequired,
  cargados: PropTypes.array.isRequired,
  omitidos: PropTypes.object.isRequired,
  obligatorio: PropTypes.bool,
  onArchivo: PropTypes.func.isRequired,
  onOmitir: PropTypes.func.isRequired,
};

const DocumentosDelPaso = ({
  campos,
  tipoSocietario,
  archivos,
  cargados,
  omitidos,
  onArchivo,
  onOmitir,
}) => {
  const { obligatorios, condicionales } = documentosDe(campos, tipoSocietario);

  return (
    <FormSections $gap={24}>
      <FormSection title="Documentación obligatoria">
        <ListaDocumentos
          documentos={obligatorios}
          archivos={archivos}
          cargados={cargados}
          omitidos={omitidos}
          obligatorio
          onArchivo={onArchivo}
          onOmitir={onOmitir}
        />
      </FormSection>
      {condicionales.length > 0 && (
        <FormSection title="Solo si corresponde">
          <ListaDocumentos
            documentos={condicionales}
            archivos={archivos}
            cargados={cargados}
            omitidos={omitidos}
            onArchivo={onArchivo}
            onOmitir={onOmitir}
          />
        </FormSection>
      )}
    </FormSections>
  );
};

DocumentosDelPaso.propTypes = {
  campos: PropTypes.object.isRequired,
  tipoSocietario: PropTypes.string,
  archivos: PropTypes.object.isRequired,
  cargados: PropTypes.array.isRequired,
  omitidos: PropTypes.object.isRequired,
  onArchivo: PropTypes.func.isRequired,
  onOmitir: PropTypes.func.isRequired,
};

export default DocumentosDelPaso;
