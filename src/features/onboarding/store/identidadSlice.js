import { createSlice } from "@reduxjs/toolkit";
import { fetchEstadoIdentidad, validarIdentidad } from "./identidadActions";

const initialState = {
  validada: false,
  validadaEn: null,
  enCurso: false,
  status: "idle",
  error: null,
  arranqueStatus: "idle",
};

const identidadSlice = createSlice({
  name: "identidad",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEstadoIdentidad.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchEstadoIdentidad.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.validada = Boolean(action.payload.validada);
        state.validadaEn = action.payload.validada_en ?? null;
        state.enCurso = Boolean(action.payload.validacion_en_curso);
      })
      .addCase(fetchEstadoIdentidad.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message ?? null;
      })
      .addCase(validarIdentidad.pending, (state) => {
        state.arranqueStatus = "loading";
        state.error = null;
      })
      .addCase(validarIdentidad.fulfilled, (state) => {
        state.arranqueStatus = "idle";
        state.enCurso = true;
      })
      .addCase(validarIdentidad.rejected, (state, action) => {
        state.arranqueStatus = "failed";
        state.error = action.payload?.message ?? null;
        if (action.payload?.yaValidada) {
          state.validada = true;
          state.error = null;
        }
      });
  },
});

export default identidadSlice.reducer;
