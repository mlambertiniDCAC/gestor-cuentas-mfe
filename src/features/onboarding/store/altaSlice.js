import { createSlice } from "@reduxjs/toolkit";
import {
  fetchDraft,
  fetchEstadoAlta,
  fetchStepConfig,
  guardarPaso,
  iniciarAlta,
} from "./altaActions";
import {
  CONDICION_LEGAL,
  pasoSiguienteDe,
  pasosDe,
  siguientePaso,
  STEP,
} from "../lib/flujos";

const initialState = {
  draftStatus: "idle",
  draftError: null,
  draftCargado: false,
  condicionLegal: null,
  tipoSocietario: null,
  completados: [],
  pasoElegido: null,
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
    irAPaso: (state, action) => {
      state.pasoElegido = action.payload;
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
        state.draftCargado = true;
        leerDraft(state, action.payload);
      })
      .addCase(fetchDraft.rejected, (state, action) => {
        state.draftStatus = "succeeded";
        state.draftCargado = true;
        state.draftError = action.payload?.message ?? null;
        if (action.payload?.status === 404) state.completados = [];
      })
      .addCase(fetchStepConfig.pending, (state) => {
        state.camposStatus = "loading";
      })
      .addCase(fetchStepConfig.fulfilled, (state, action) => {
        state.camposStatus = "succeeded";
        state.campos = {
          ...state.campos,
          [action.payload.clave]: action.payload.campos,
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
        state.pasoElegido = pasoSiguienteDe(
          action.payload.condicionLegal,
          STEP.CERO
        );
        if (
          state.condicionLegal &&
          action.payload.condicionLegal !== state.condicionLegal
        ) {
          state.formValues = {};
          state.tipoSocietario = null;
        }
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
        state.pasoElegido = pasoSiguienteDe(
          state.condicionLegal,
          action.payload.step
        );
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

export const { irAPaso } = altaSlice.actions;

const completadosDe = (state) => {
  const { condicionLegal, completados } = state.alta;
  const identidadAlDia =
    condicionLegal === CONDICION_LEGAL.PF && state.identidad?.validada;
  return identidadAlDia ? [...completados, STEP.DOS] : completados;
};

export const selectPasoActual = (state) => {
  const { condicionLegal, pasoElegido } = state.alta;
  if (pasoElegido && pasosDe(condicionLegal).includes(pasoElegido))
    return pasoElegido;
  return siguientePaso(condicionLegal, completadosDe(state));
};

export const selectPasoAnterior = (state) => {
  const pasos = pasosDe(state.alta.condicionLegal);
  const indice = pasos.indexOf(selectPasoActual(state));
  return indice > 0 ? pasos[indice - 1] : null;
};

export default altaSlice.reducer;
