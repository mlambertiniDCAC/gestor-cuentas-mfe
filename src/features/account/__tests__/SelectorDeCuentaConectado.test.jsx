import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { ThemeProvider } from "styled-components";
import { lightTheme } from "../../../assets/themes";

const { rootReducer } = await import("../../../store/store");
const { default: SelectorDeCuentaConectado } =
  await import("../components/SelectorDeCuentaConectado");

const cuenta = (id, alias) => ({
  id,
  cuentaIdExterno: `ext-${id}`,
  alias,
  cvu: `00000031000000000000${String(id).padStart(2, "0")}`,
});

const renderCon = (items) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      account: {
        items,
        selectedId: items[0]?.cuentaIdExterno ?? null,
        status: "succeeded",
        error: null,
        errorForbidden: false,
        aliasStatus: "idle",
        aliasError: null,
      },
    },
  });
  render(
    <Provider store={store}>
      <ThemeProvider theme={lightTheme}>
        <SelectorDeCuentaConectado />
      </ThemeProvider>
    </Provider>
  );
  return store;
};

describe("selector de cuenta de la cabecera", () => {
  it("con una sola cuenta no aparece", () => {
    renderCon([cuenta(1, "uno.alias")]);
    expect(screen.queryByLabelText("Cuenta")).toBeNull();
  });

  it("con más de una cuenta deja cambiar la seleccionada", () => {
    const store = renderCon([cuenta(1, "uno.alias"), cuenta(2, "dos.alias")]);
    fireEvent.change(screen.getByLabelText("Cuenta"), {
      target: { value: "ext-2" },
    });
    expect(store.getState().account.selectedId).toBe("ext-2");
  });
});
