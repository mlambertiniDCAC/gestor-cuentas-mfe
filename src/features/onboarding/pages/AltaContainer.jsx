import { useDispatch, useSelector } from "react-redux";
import { Button } from "src/components/Button";
import { InfoMessage } from "src/components/common/InfoMessage";
import { Typography } from "src/components/Typography";
import { selectSujetoActivo } from "../store/onboardingSlice";
import { fetchSujetos } from "../store/onboardingActions";
import { admiteCarga } from "../lib/estados";
import { Actions, Card, Wrapper } from "../components/FormCard";
import AltaPage from "./AltaPage";
import AltaEstadoPage from "./AltaEstadoPage";

const SIN_ALTA =
  "Todavía no encontramos tu alta. Si acabás de registrarte, probá de nuevo en unos segundos.";

const SinAlta = () => {
  const dispatch = useDispatch();

  return (
    <Wrapper>
      <Card onSubmit={(evento) => evento.preventDefault()}>
        <Typography variant="h5" fontWeight="bold">
          Tu alta todavía no está abierta
        </Typography>
        <InfoMessage variant="info" message={SIN_ALTA} />
        <Actions>
          <Button
            tone="brand"
            role="primary"
            type="button"
            onClick={() => dispatch(fetchSujetos())}
          >
            Reintentar
          </Button>
        </Actions>
      </Card>
    </Wrapper>
  );
};

const AltaContainer = () => {
  const sujeto = useSelector(selectSujetoActivo);

  if (!sujeto) return <SinAlta />;

  if (admiteCarga(sujeto.estado)) {
    return <AltaPage sujetoId={sujeto.sujetoId} />;
  }

  return <AltaEstadoPage estado={sujeto.estado} />;
};

export default AltaContainer;
