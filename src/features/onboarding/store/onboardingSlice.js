import { createSlice } from "@reduxjs/toolkit";
import { fetchSujetos } from "./onboardingActions";
import { pickSujetoActivo, puedeOperar } from "../lib/estados";

const initialState = {
  sujetos: [],
  status: "idle",
  error: null,
};

const onboardingSlice = createSlice({
  name: "onboarding",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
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

export default onboardingSlice.reducer;
