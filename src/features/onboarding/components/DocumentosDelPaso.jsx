import PropTypes from "prop-types";
import styled from "styled-components";
import { Typography } from "src/components/Typography";
import { documentosDe } from "../lib/documentos";

const Grupo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Doc = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ListaDocumentos = ({ documentos, archivos, cargados, onArchivo }) => (
  <Grupo>
    {documentos.map(({ value, label }) => (
      <Doc key={value}>
        <Typography variant="small">{label}</Typography>
        <input
          aria-label={label}
          type="file"
          name={value}
          onChange={(event) =>
            onArchivo(value, event.target.files?.[0] ?? null)
          }
        />
        {cargados.includes(value) && !archivos[value] && (
          <Typography variant="small">Ya cargado</Typography>
        )}
      </Doc>
    ))}
  </Grupo>
);

ListaDocumentos.propTypes = {
  documentos: PropTypes.array.isRequired,
  archivos: PropTypes.object.isRequired,
  cargados: PropTypes.array.isRequired,
  onArchivo: PropTypes.func.isRequired,
};

const DocumentosDelPaso = ({
  campos,
  tipoSocietario,
  archivos,
  cargados,
  onArchivo,
}) => {
  const { obligatorios, condicionales } = documentosDe(campos, tipoSocietario);

  return (
    <Grupo>
      <Typography variant="small" fontWeight="bold">
        Documentación obligatoria
      </Typography>
      <ListaDocumentos
        documentos={obligatorios}
        archivos={archivos}
        cargados={cargados}
        onArchivo={onArchivo}
      />
      {condicionales.length > 0 && (
        <>
          <Typography variant="small" fontWeight="bold">
            Solo si corresponde
          </Typography>
          <ListaDocumentos
            documentos={condicionales}
            archivos={archivos}
            cargados={cargados}
            onArchivo={onArchivo}
          />
        </>
      )}
    </Grupo>
  );
};

DocumentosDelPaso.propTypes = {
  campos: PropTypes.object.isRequired,
  tipoSocietario: PropTypes.string,
  archivos: PropTypes.object.isRequired,
  cargados: PropTypes.array.isRequired,
  onArchivo: PropTypes.func.isRequired,
};

export default DocumentosDelPaso;
