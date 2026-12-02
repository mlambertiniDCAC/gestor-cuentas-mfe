import { createSlice } from "@reduxjs/toolkit";
import { fetchSujetos, registrar } from "./onboardingActions";
import { pickSujetoActivo, puedeOperar } from "../lib/estados";

const initialState = {
  sujetos: [],
  status: "idle",
  error: null,
  registroStatus: "idle",
  registroError: null,
};

const onboardingSlice = createSlice({
  name: "onboarding",
  initialState,
  reducers: {
    limpiarErrorDeRegistro: (state) => {
      state.registroStatus = "idle";
      state.registroError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registrar.pending, (state) => {
        state.registroStatus = "loading";
        state.registroError = null;
      })
      .addCase(registrar.fulfilled, (state) => {
        state.registroStatus = "succeeded";
      })
      .addCase(registrar.rejected, (state, action) => {
        state.registroStatus = "failed";
        state.registroError = action.payload?.sujetoAjeno
          ? "Ese CUIT ya está registrado por otra persona. Si es tuyo, escribinos."
          : (action.payload?.message ?? null);
      })
      .addCase(fetchSujetos.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchSujetos.fulfilled, (state, action) => {
        state.sujetos = action.payload;
        state.status = "succeeded";
      })
      .addCase(fetchSujetos.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message ?? null;
      });
  },
});

export const selectSujetoActivo = (state) =>
  pickSujetoActivo(state.onboarding.sujetos);

export const selectPuedeOperar = (state) =>
  state.onboarding.sujetos.some(({ estado }) => puedeOperar(estado));

export const { limpiarErrorDeRegistro } = onboardingSlice.actions;
export default onboardingSlice.reducer;
