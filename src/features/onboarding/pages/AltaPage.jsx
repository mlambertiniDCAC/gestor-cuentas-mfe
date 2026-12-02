import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";
import { InfoMessage } from "src/components/common/InfoMessage";
import Skeleton from "src/components/common/Skeleton";
import {
  fetchDraft,
  fetchStepConfig,
  guardarPaso,
  iniciarAlta,
} from "../store/altaActions";
import { fetchSujetos } from "../store/onboardingActions";
import { selectPasoActual } from "../store/altaSlice";
import { CONDICION_LEGAL, STEP, TITULO_PASO, pasosDe } from "../lib/flujos";
import CamposDelPaso from "../components/CamposDelPaso";
import DocumentosDelPaso from "../components/DocumentosDelPaso";
import { documentosDe, faltantes } from "../lib/documentos";
import {
  Actions,
  Card,
  ERROR_COLOR,
  Field,
  Wrapper,
} from "../components/FormCard";
import { esCuitValido, refExternaDeCuit } from "../lib/refExterna";

const valoresIniciales = (campos) =>
  Object.entries(campos).reduce((acc, [nombre, campo]) => {
    const booleano =
      campo.input_type === "toggle" || campo.input_type === "checkbox";
    return { ...acc, [nombre]: booleano ? false : "" };
  }, {});

const AltaPage = ({ sujetoId }) => {
  const dispatch = useDispatch();
  const {
    draftStatus,
    condicionLegal,
    tipoSocietario,
    completados,
    formValues,
    campos,
    guardadoStatus,
    guardadoError,
    camposStatus,
  } = useSelector((state) => state.alta);
  const paso = useSelector(selectPasoActual);
  const [valores, setValores] = useState({});
  const [archivos, setArchivos] = useState({});
  const [faltaAlgo, setFaltaAlgo] = useState(false);
  const [cuit, setCuit] = useState("");
  const pideCuit = !sujetoId && paso === STEP.CERO;

  useEffect(() => {
    if (draftStatus === "idle" && sujetoId) dispatch(fetchDraft({ sujetoId }));
  }, [dispatch, draftStatus, sujetoId]);

  const camposDelPaso = paso ? campos[paso] : null;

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
    if (camposDelPaso) setValores(valoresIniciales(camposDelPaso));
    setArchivos({});
    setFaltaAlgo(false);
  }, [camposDelPaso, paso]);

  const cargados = useMemo(
    () => Object.keys(formValues[STEP.DOS] ?? {}),
    [formValues]
  );

  const total = pasosDe(condicionLegal).length;
  const numero = paso ? pasosDe(condicionLegal).indexOf(paso) + 1 : total;

  if (!camposDelPaso && camposStatus === "failed") {
    return (
      <Wrapper>
        <Card as="div">
          <InfoMessage
            variant="danger"
            message="No pudimos cargar este paso del alta. Probá de nuevo."
          />
          <Actions>
            <Button
              tone="brand"
              role="secondary"
              type="button"
              onClick={() =>
                dispatch(
                  fetchStepConfig({
                    condicionLegal,
                    step: paso,
                    tipoSocietario:
                      paso === STEP.DOS ? tipoSocietario : undefined,
                  })
                )
              }
            >
              Reintentar
            </Button>
          </Actions>
        </Card>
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

  const enviar = (event) => {
    event.preventDefault();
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
      if (faltantes(obligatorios, archivos, cargados).length > 0) {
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

  return (
    <Wrapper>
      <Card onSubmit={enviar} noValidate>
        <Typography variant="small">
          Paso {numero} de {total}
        </Typography>
        <Typography variant="h3">{TITULO_PASO[paso]}</Typography>
        {pideCuit && (
          <Field>
            <Typography variant="small">CUIT o CUIL del titular</Typography>
            <input
              aria-label="CUIT o CUIL del titular"
              type="text"
              name="cuit"
              value={cuit}
              onChange={(event) => setCuit(event.target.value)}
            />
            {cuit !== "" && !esCuitValido(cuit) && (
              <Typography variant="small" color={ERROR_COLOR}>
                El CUIT o CUIL no es válido
              </Typography>
            )}
          </Field>
        )}
        {paso === STEP.DOS ? (
          <DocumentosDelPaso
            campos={camposDelPaso}
            tipoSocietario={tipoSocietario}
            archivos={archivos}
            cargados={cargados}
            onArchivo={(codigo, file) =>
              setArchivos((previos) => ({ ...previos, [codigo]: file }))
            }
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
        <Actions>
          <Button
            tone="brand"
            role="primary"
            type="submit"
            loading={guardadoStatus === "loading"}
            disabled={guardadoStatus === "loading" || sinElegir || sinAceptar}
          >
            {paso === STEP.FINAL ? "Enviar mi alta" : "Continuar"}
          </Button>
        </Actions>
        {completados.length > 0 && (
          <Typography variant="small">
            Guardamos lo que cargaste: podés volver y seguir después.
          </Typography>
        )}
      </Card>
    </Wrapper>
  );
};

AltaPage.propTypes = {
  sujetoId: PropTypes.string,
};

export default AltaPage;
