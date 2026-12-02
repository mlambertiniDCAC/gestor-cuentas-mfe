import { useSelector } from "react-redux";
import { selectSujetoActivo } from "../store/onboardingSlice";
import { admiteCarga } from "../lib/estados";
import AltaPage from "./AltaPage";
import AltaEstadoPage from "./AltaEstadoPage";

const AltaContainer = () => {
  const sujeto = useSelector(selectSujetoActivo);

  if (!sujeto) return <AltaPage sujetoId={null} />;

  if (admiteCarga(sujeto.estado)) {
    return <AltaPage sujetoId={sujeto.sujetoId} />;
  }

  return <AltaEstadoPage estado={sujeto.estado} />;
};

export default AltaContainer;
