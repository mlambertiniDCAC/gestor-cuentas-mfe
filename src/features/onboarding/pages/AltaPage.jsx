import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { Typography } from "src/components/Typography";
import { Button } from "src/components/Button";
import { InputForm } from "src/components/Form/InputForm";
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
  irAPaso,
  selectPasoActual,
  selectPasoAnterior,
} from "../store/altaSlice";
import { CONDICION_LEGAL, STEP, TITULO_PASO, pasosDe } from "../lib/flujos";
import CamposDelPaso from "../components/CamposDelPaso";
import DocumentosDelPaso from "../components/DocumentosDelPaso";
import { documentosDe, faltantes } from "../lib/documentos";
import { Wrapper } from "../components/FormCard";
import { esCuitValido, refExternaDeCuit } from "../lib/refExterna";

const valoresIniciales = (campos, guardados) =>
  Object.entries(campos).reduce((acc, [nombre, campo]) => {
    const booleano =
      campo.input_type === "toggle" || campo.input_type === "checkbox";
    const guardado = guardados?.[nombre];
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
    completados,
    formValues,
    campos,
    guardadoStatus,
    guardadoError,
    camposStatus,
  } = useSelector((state) => state.alta);
  const paso = useSelector(selectPasoActual);
  const pasoAnterior = useSelector(selectPasoAnterior);
  const [valores, setValores] = useState({});
  const [archivos, setArchivos] = useState({});
  const [faltaAlgo, setFaltaAlgo] = useState(false);
  const [cuit, setCuit] = useState("");
  const pideCuit = !sujetoId && paso === STEP.CERO;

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
    setFaltaAlgo(false);
  }, [camposDelPaso, guardadosDelPaso, paso]);

  const cargados = useMemo(
    () => Object.keys(formValues[STEP.DOS] ?? {}),
    [formValues]
  );

  const total = pasosDe(condicionLegal).length;
  const numero = paso ? pasosDe(condicionLegal).indexOf(paso) + 1 : total;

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
      <WizardStepCard onSubmit={enviar}>
        <WizardStepCard.Header
          title={TITULO_PASO[paso]}
          subtitle={`Paso ${numero} de ${total}`}
        />
        <WizardStepCard.Body gap={20}>
          {pideCuit && (
            <InputForm
              type="cuit"
              name="cuit"
              label="CUIT o CUIL del titular"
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
          {completados.length > 0 && (
            <Typography variant="small">
              Guardamos lo que cargaste: podés volver y seguir después.
            </Typography>
          )}
        </WizardStepCard.Body>
        <WizardStepCard.Footer
          onPrevious={
            pasoAnterior ? () => dispatch(irAPaso(pasoAnterior)) : undefined
          }
          previousLabel="Volver"
          nextLabel={paso === STEP.FINAL ? "Enviar mi alta" : "Continuar"}
          isNextLoading={guardadoStatus === "loading"}
          isNextDisabled={
            guardadoStatus === "loading" || sinElegir || sinAceptar
          }
        />
      </WizardStepCard>
    </Wrapper>
  );
};

AltaPage.propTypes = {
  sujetoId: PropTypes.string,
};

export default AltaPage;
