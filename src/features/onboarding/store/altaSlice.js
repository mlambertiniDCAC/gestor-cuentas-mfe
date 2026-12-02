import { createSlice } from "@reduxjs/toolkit";
import {
  fetchDraft,
  fetchEstadoAlta,
  fetchStepConfig,
  guardarPaso,
  iniciarAlta,
} from "./altaActions";
import { siguientePaso, STEP } from "../lib/flujos";

const initialState = {
  draftStatus: "idle",
  draftError: null,
  condicionLegal: null,
  tipoSocietario: null,
  completados: [],
  formValues: {},
  campos: {},
  camposStatus: "idle",
  guardadoStatus: "idle",
  guardadoError: null,
  estado: null,
  firma: null,
};

const leerDraft = (state, draft) => {
  state.completados = draft?.completed_steps ?? [];
  state.formValues = draft?.form_values ?? {};
  state.condicionLegal =
    state.formValues[STEP.CERO]?.condicion_legal ?? state.condicionLegal;
  state.tipoSocietario =
    state.formValues[STEP.UNO]?.tipo_societario ?? state.tipoSocietario;
};

const altaSlice = createSlice({
  name: "alta",
  initialState,
  reducers: {
    elegirCondicionLegal: (state, action) => {
      state.condicionLegal = action.payload;
    },
    limpiarErrorDeGuardado: (state) => {
      state.guardadoStatus = "idle";
      state.guardadoError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDraft.pending, (state) => {
        state.draftStatus = "loading";
        state.draftError = null;
      })
      .addCase(fetchDraft.fulfilled, (state, action) => {
        state.draftStatus = "succeeded";
        leerDraft(state, action.payload);
      })
      .addCase(fetchDraft.rejected, (state, action) => {
        state.draftStatus = "succeeded";
        state.draftError = action.payload?.message ?? null;
        state.completados = [];
      })
      .addCase(fetchStepConfig.pending, (state) => {
        state.camposStatus = "loading";
      })
      .addCase(fetchStepConfig.fulfilled, (state, action) => {
        state.camposStatus = "succeeded";
        state.campos = {
          ...state.campos,
          [action.payload.step]: action.payload.campos,
        };
      })
      .addCase(fetchStepConfig.rejected, (state) => {
        state.camposStatus = "failed";
      })
      .addCase(iniciarAlta.pending, (state) => {
        state.guardadoStatus = "loading";
        state.guardadoError = null;
      })
      .addCase(iniciarAlta.fulfilled, (state, action) => {
        state.guardadoStatus = "idle";
        state.condicionLegal = action.payload.condicionLegal;
        state.completados = action.payload.progreso?.completed_steps ?? [
          STEP.CERO,
        ];
      })
      .addCase(iniciarAlta.rejected, (state, action) => {
        state.guardadoStatus = "failed";
        state.guardadoError = action.payload?.message ?? null;
      })
      .addCase(guardarPaso.pending, (state) => {
        state.guardadoStatus = "loading";
        state.guardadoError = null;
      })
      .addCase(guardarPaso.fulfilled, (state, action) => {
        state.guardadoStatus = "idle";
        state.completados = action.payload.progreso?.completed_steps ?? [
          ...state.completados,
          action.payload.step,
        ];
      })
      .addCase(guardarPaso.rejected, (state, action) => {
        state.guardadoStatus = "failed";
        state.guardadoError = action.payload?.message ?? null;
      })
      .addCase(fetchEstadoAlta.fulfilled, (state, action) => {
        state.estado = action.payload?.estado ?? null;
        state.firma = action.payload?.firma ?? null;
      });
  },
});

export const selectPasoActual = (state) =>
  siguientePaso(state.alta.condicionLegal, state.alta.completados);

export const selectCamposDelPaso = (state, step) =>
  state.alta.campos[step] ?? null;

export const { elegirCondicionLegal, limpiarErrorDeGuardado } =
  altaSlice.actions;
export default altaSlice.reducer;
