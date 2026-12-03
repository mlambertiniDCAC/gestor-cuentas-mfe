import { useDispatch, useSelector } from "react-redux";
import { selectAccount } from "../store/accountSlice";
import AccountSelector from "./AccountSelector";

/**
 * El selector de cuenta vive en la cabecera de la página, en el lugar donde
 * dcp-frontend pone el selector de sociedad operadora. Se conecta solo porque
 * ahí no hay ningún contenedor que le pase el estado.
 */
const SelectorDeCuentaConectado = () => {
  const dispatch = useDispatch();
  const { items, selectedId } = useSelector((state) => state.account);

  if (items.length < 2) return null;

  return (
    <AccountSelector
      accounts={items}
      selectedId={selectedId}
      onChange={(id) => dispatch(selectAccount(id))}
    />
  );
};

export default SelectorDeCuentaConectado;
