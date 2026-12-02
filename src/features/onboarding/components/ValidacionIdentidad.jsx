import PropTypes from "prop-types";
import InfoAlert from "src/components/common/InfoAlert";
import { InfoMessage } from "src/components/common/InfoMessage";
import Skeleton from "src/components/common/Skeleton";

const AVISO_DE_SALIDA =
  "Te vamos a llevar a 4i Digital, fuera de deCampoCréditos. Tené a mano tu DNI y un dispositivo con cámara. Cuando termines, volvés a este paso para aceptar los términos.";

const YA_VALIDADA =
  "Tu identidad ya está validada. Continuá para aceptar los términos y condiciones.";

const VALIDACION_EMPEZADA =
  "Tenés una validación empezada. Si no la terminaste, volvé a empezarla.";

const ValidacionIdentidad = ({
  validada,
  verificando,
  enCurso,
  error,
  retorno,
}) => {
  if (verificando) return <Skeleton width="100%" height="48px" />;

  if (validada) return <InfoMessage variant="success" message={YA_VALIDADA} />;

  const enRevision = Boolean(retorno && !retorno.reintentable);

  return (
    <>
      {!enRevision && <InfoMessage variant="info" message={AVISO_DE_SALIDA} />}
      {enCurso && (
        <InfoMessage variant="warning" message={VALIDACION_EMPEZADA} />
      )}
      {retorno && (
        <InfoAlert
          variant={retorno.reintentable ? "danger" : "warning"}
          title={retorno.titulo}
          description={retorno.mensaje}
        />
      )}
      {error && <InfoMessage variant="danger" message={error} />}
    </>
  );
};

ValidacionIdentidad.propTypes = {
  validada: PropTypes.bool,
  verificando: PropTypes.bool,
  enCurso: PropTypes.bool,
  error: PropTypes.string,
  retorno: PropTypes.shape({
    titulo: PropTypes.string.isRequired,
    mensaje: PropTypes.string.isRequired,
    reintentable: PropTypes.bool,
  }),
};

export default ValidacionIdentidad;
