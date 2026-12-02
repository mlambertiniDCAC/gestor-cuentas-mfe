import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "src/components/Button";
import { InputForm } from "src/components/Form/InputForm";
import { FormSection } from "src/components/Form/FormSection";
import InfoAlert from "src/components/common/InfoAlert";
import Timeline from "src/components/Timeline/Timeline";
import WizardStepCard from "src/components/WizardStepCard/WizardStepCard";
import { InfoMessage } from "src/components/common/InfoMessage";
import Skeleton from "src/components/common/Skeleton";
import {
  fetchDraft,
  fetchStepConfig,
  guardarPaso,
  iniciarAlta,
} from "../store/altaActions";
import { fetchSujetos } from "../store/onboardingActions";
import {
  fetchEstadoIdentidad,
  validarIdentidad,
} from "../store/identidadActions";
import {
  irAPaso,
  selectPasoActual,
  selectPasoAnterior,
} from "../store/altaSlice";
import {
  CONDICION_LEGAL,
  STEP,
  cabeceraDe,
  pasosDe,
  pasosDelTimeline,
} from "../lib/flujos";
import CamposDelPaso from "../components/CamposDelPaso";
import DocumentosDelPaso from "../components/DocumentosDelPaso";
import ValidacionIdentidad from "../components/ValidacionIdentidad";
import { documentosDe, faltantes } from "../lib/documentos";
import {
  CAMPOS_DE_REGULACION,
  valoresARegulaciones,
} from "../lib/presentacion";
import { Columna, Wrapper } from "../components/FormCard";
import { esCuitValido, refExternaDeCuit } from "../lib/refExterna";
import { PARAM_RETORNO, irAValidacion, retornoDe } from "../lib/identidad";
import { limpiarDeLaQuery, queryActual } from "src/lib/navegar";

/** El aviso al pie del cuerpo, cuando el paso tiene algo que avisar. */
const AVISO_DEL_PASO = {
  [STEP.CERO]: {
    title: "La condición legal define el resto del alta.",
    description:
      "Si te equivocás, podés volver a este paso y cambiarla: lo cargado para la otra condición se descarta.",
  },
  [STEP.UNO]: {
    title: "Guardamos lo que cargaste.",
    description: "Podés volver a un paso anterior y seguir después.",
  },
};

const NO_PUDIMOS_SALIR =
  "No pudimos abrir la validación de identidad. Probá de nuevo.";

const etiquetaDeIdentidad = (puedeSeguir, chequeoFallado) => {
  if (puedeSeguir) return "Continuar";
  return chequeoFallado ? "Reintentar" : "Validar identidad";
};

/**
 * Una declaración de compliance no arranca contestada: si el draft todavía no
 * tiene las regulaciones, el campo queda sin valor y el paso no se puede enviar.
 */
const valoresIniciales = (campos, guardados) =>
  Object.entries(campos).reduce((acc, [nombre, campo]) => {
    const guardado = guardados?.[nombre];
    if (guardado === undefined && CAMPOS_DE_REGULACION.includes(nombre))
      return acc;
    const booleano =
      campo.input_type === "toggle" || campo.input_type === "checkbox";
    return {
      ...acc,
      [nombre]: guardado ?? (booleano ? false : ""),
    };
  }, {});

const AltaPage = ({ sujetoId }) => {
  const dispatch = useDispatch();
  const {
    draftStatus,
    condicionLegal,
    tipoSocietario,
    formValues,
    campos,
    guardadoStatus,
    guardadoError,
    camposStatus,
  } = useSelector((state) => state.alta);
  const identidad = useSelector((state) => state.identidad);
  const paso = useSelector(selectPasoActual);
  const pasoAnterior = useSelector(selectPasoAnterior);
  const [valores, setValores] = useState({});
  const [archivos, setArchivos] = useState({});
  const [omitidos, setOmitidos] = useState({});
  const [faltaAlgo, setFaltaAlgo] = useState(false);
  const [cuit, setCuit] = useState("");
  const [errorDeSalida, setErrorDeSalida] = useState(null);
  const [retorno] = useState(() => retornoDe(queryActual()));
  const pideCuit = !sujetoId && paso === STEP.CERO;
  const esPasoDeIdentidad =
    paso === STEP.DOS && condicionLegal === CONDICION_LEGAL.PF;

  useEffect(() => {
    limpiarDeLaQuery(Object.values(PARAM_RETORNO));
  }, []);

  useEffect(() => {
    if (condicionLegal === CONDICION_LEGAL.PF && identidad.status === "idle")
      dispatch(fetchEstadoIdentidad());
  }, [dispatch, condicionLegal, identidad.status]);

  useEffect(() => {
    if (draftStatus === "idle" && sujetoId) dispatch(fetchDraft({ sujetoId }));
  }, [dispatch, draftStatus, sujetoId]);

  const camposDelPaso = paso ? campos[paso] : null;
  const guardadosDelPaso = useMemo(
    () => (paso ? formValues[paso] : null),
    [formValues, paso]
  );

  useEffect(() => {
    if ((draftStatus !== "succeeded" && sujetoId) || !paso || camposDelPaso)
      return;
    dispatch(
      fetchStepConfig({
        condicionLegal,
        step: paso,
        tipoSocietario: paso === STEP.DOS ? tipoSocietario : undefined,
      })
    );
  }, [
    dispatch,
    draftStatus,
    paso,
    camposDelPaso,
    condicionLegal,
    tipoSocietario,
    sujetoId,
  ]);

  useEffect(() => {
    if (camposDelPaso)
      setValores(valoresIniciales(camposDelPaso, guardadosDelPaso));
    setArchivos({});
    setOmitidos({});
    setFaltaAlgo(false);
  }, [camposDelPaso, guardadosDelPaso, paso]);

  const cargados = useMemo(
    () => Object.keys(formValues[STEP.DOS] ?? {}),
    [formValues]
  );

  const pasos = pasosDe(condicionLegal);
  const total = pasos.length;
  const indice = paso ? pasos.indexOf(paso) : total - 1;
  const cabecera =
    cabeceraDe(condicionLegal, paso) ?? cabeceraDe(null, STEP.CERO);

  const reintentarPaso = () =>
    dispatch(
      fetchStepConfig({
        condicionLegal,
        step: paso,
        tipoSocietario: paso === STEP.DOS ? tipoSocietario : undefined,
      })
    );

  if (!camposDelPaso && camposStatus === "failed") {
    return (
      <Wrapper>
        <WizardStepCard onSubmit={(evento) => evento.preventDefault()}>
          <WizardStepCard.Header title="No pudimos cargar este paso" />
          <WizardStepCard.Body>
            <InfoMessage
              variant="danger"
              message="No pudimos cargar este paso del alta. Probá de nuevo."
            />
          </WizardStepCard.Body>
          <WizardStepCard.Footer>
            <Button
              tone="brand"
              role="primary"
              type="button"
              onClick={reintentarPaso}
            >
              Reintentar
            </Button>
          </WizardStepCard.Footer>
        </WizardStepCard>
      </Wrapper>
    );
  }

  if ((draftStatus !== "succeeded" && sujetoId) || !camposDelPaso) {
    return (
      <Wrapper>
        <Skeleton width="100%" height="240px" />
      </Wrapper>
    );
  }

  const verificandoIdentidad =
    identidad.status === "idle" || identidad.status === "loading";
  const chequeoFallado = identidad.status === "failed";
  const enRevision = Boolean(retorno && !retorno.reintentable);
  const puedeSeguirDeIdentidad = identidad.validada || enRevision;

  const arrancarValidacion = () => {
    setErrorDeSalida(null);
    dispatch(validarIdentidad()).then((accion) => {
      if (accion.meta.requestStatus !== "fulfilled") return;
      if (!irAValidacion(accion.payload?.url_4i))
        setErrorDeSalida(NO_PUDIMOS_SALIR);
    });
  };

  const enviar = (event) => {
    event.preventDefault();
    if (esPasoDeIdentidad) {
      if (puedeSeguirDeIdentidad) dispatch(irAPaso(STEP.FINAL));
      else if (chequeoFallado) dispatch(fetchEstadoIdentidad());
      else arrancarValidacion();
      return;
    }
    if (paso === STEP.CERO) {
      dispatch(
        iniciarAlta({
          sujetoId: sujetoId ?? refExternaDeCuit(cuit),
          condicionLegal: valores.condicion_legal,
        })
      ).then((accion) => {
        if (accion.meta.requestStatus === "fulfilled") dispatch(fetchSujetos());
      });
      return;
    }
    if (paso === STEP.DOS) {
      const { obligatorios } = documentosDe(camposDelPaso, tipoSocietario);
      if (faltantes(obligatorios, archivos, cargados, omitidos).length > 0) {
        setFaltaAlgo(true);
        return;
      }
      dispatch(
        guardarPaso({
          sujetoId,
          condicionLegal,
          step: paso,
          data: {},
          archivos: Object.entries(archivos)
            .filter(([, file]) => file)
            .map(([codigo, file]) => ({ codigo, file })),
          omitidos,
        })
      ).then(() => dispatch(fetchDraft({ sujetoId })));
      return;
    }
    dispatch(
      guardarPaso({ sujetoId, condicionLegal, step: paso, data: valores })
    ).then((accion) => {
      if (accion.meta.requestStatus !== "fulfilled") return;
      if (paso === STEP.FINAL) dispatch(fetchSujetos());
      else dispatch(fetchDraft({ sujetoId }));
    });
  };

  const sinElegir =
    paso === STEP.CERO &&
    (!Object.values(CONDICION_LEGAL).includes(valores.condicion_legal) ||
      (pideCuit && !esCuitValido(cuit)));
  const sinAceptar =
    paso === STEP.FINAL && !valores.terminos_condiciones_aceptado;
  const sinRegular =
    CAMPOS_DE_REGULACION.some((campo) => camposDelPaso[campo]) &&
    valoresARegulaciones(valores).length === 0;

  const etiquetaDelBoton = () => {
    if (esPasoDeIdentidad)
      return etiquetaDeIdentidad(puedeSeguirDeIdentidad, chequeoFallado);
    return paso === STEP.FINAL ? "Enviar mi alta" : "Continuar";
  };

  return (
    <Wrapper>
      <Columna>
        {paso !== STEP.CERO && (
          <Timeline
            steps={pasosDelTimeline(condicionLegal)}
            currentStepId={indice}
          />
        )}
        <WizardStepCard onSubmit={enviar}>
          <WizardStepCard.Header
            title={cabecera.titulo}
            subtitle={cabecera.bajada}
          />
          <WizardStepCard.Body gap={24}>
            {pideCuit && (
              <FormSection title="CUIT o CUIL del titular">
                <InputForm
                  type="cuit"
                  name="cuit"
                  placeholder="20-12345678-9"
                  value={cuit}
                  enabledBorder
                  onChange={(campo, valor) => setCuit(valor)}
                  error={
                    cuit !== "" && !esCuitValido(cuit)
                      ? "El CUIT o CUIL no es válido"
                      : undefined
                  }
                />
              </FormSection>
            )}
            {esPasoDeIdentidad ? (
              <ValidacionIdentidad
                validada={identidad.validada}
                verificando={verificandoIdentidad}
                enCurso={identidad.enCurso}
                error={errorDeSalida ?? identidad.error ?? undefined}
                retorno={retorno}
              />
            ) : paso === STEP.DOS ? (
              <DocumentosDelPaso
                campos={camposDelPaso}
                tipoSocietario={tipoSocietario}
                archivos={archivos}
                cargados={cargados}
                omitidos={omitidos}
                onArchivo={(codigo, file) =>
                  setArchivos((previos) => ({ ...previos, [codigo]: file }))
                }
                onOmitir={(codigo, omitido, motivo) => {
                  setArchivos((previos) => ({ ...previos, [codigo]: null }));
                  setOmitidos((previos) => {
                    const siguiente = { ...previos };
                    if (omitido) siguiente[codigo] = { motivo };
                    else delete siguiente[codigo];
                    return siguiente;
                  });
                }}
              />
            ) : (
              <CamposDelPaso
                campos={camposDelPaso}
                valores={valores}
                onChange={(nombre, valor) =>
                  setValores((previos) => ({ ...previos, [nombre]: valor }))
                }
              />
            )}
            {faltaAlgo && (
              <InfoMessage
                variant="warning"
                message="Te falta cargar alguno de los documentos obligatorios."
              />
            )}
            {guardadoError && (
              <InfoMessage variant="danger" message={guardadoError} />
            )}
            {AVISO_DEL_PASO[paso] && <InfoAlert {...AVISO_DEL_PASO[paso]} />}
          </WizardStepCard.Body>
          <WizardStepCard.Footer
            onPrevious={
              pasoAnterior ? () => dispatch(irAPaso(pasoAnterior)) : undefined
            }
            previousLabel="Volver"
            nextLabel={etiquetaDelBoton()}
            isNextLoading={
              guardadoStatus === "loading" ||
              identidad.arranqueStatus === "loading"
            }
            isNextDisabled={
              guardadoStatus === "loading" ||
              sinElegir ||
              sinAceptar ||
              sinRegular ||
              (esPasoDeIdentidad &&
                (verificandoIdentidad ||
                  identidad.arranqueStatus === "loading"))
            }
          />
        </WizardStepCard>
      </Columna>
    </Wrapper>
  );
};

AltaPage.propTypes = {
  sujetoId: PropTypes.string,
};

export default AltaPage;
