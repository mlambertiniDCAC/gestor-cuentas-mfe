import { createSlice } from "@reduxjs/toolkit";
import { fetchActividad, fetchComprobante } from "./actividadActions";

const initialState = {
  items: [],
  proximoCursor: null,
  status: "idle",
  paginando: false,
  error: null,
  errorForbidden: false,
  cuentaPedida: undefined,
  comprobante: { movimientoId: null, datos: null },
};

const actividadSlice = createSlice({
  name: "actividad",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchActividad.pending, (state, action) => {
        const { cuentaCvuId, after } = action.meta.arg;
        if (after) {
          state.paginando = true;
          return;
        }
        state.status = "loading";
        state.error = null;
        state.errorForbidden = false;
        if (cuentaCvuId !== state.cuentaPedida) {
          state.items = [];
          state.proximoCursor = null;
        }
        state.cuentaPedida = cuentaCvuId;
      })
      .addCase(fetchActividad.fulfilled, (state, action) => {
        const { cuentaCvuId, after } = action.meta.arg;
        if (cuentaCvuId !== state.cuentaPedida) return;
        state.paginando = false;
        state.status = "succeeded";
        state.items = after
          ? [...state.items, ...action.payload.items]
          : action.payload.items;
        state.proximoCursor = action.payload.proximoCursor;
      })
      .addCase(fetchComprobante.pending, (state, action) => {
        state.comprobante = {
          movimientoId: action.meta.arg.movimientoId,
          datos: null,
        };
      })
      .addCase(fetchComprobante.fulfilled, (state, action) => {
        if (action.meta.arg.movimientoId !== state.comprobante.movimientoId) {
          return;
        }
        state.comprobante.datos = action.payload;
      })
      .addCase(fetchComprobante.rejected, (state, action) => {
        if (action.meta.arg.movimientoId !== state.comprobante.movimientoId) {
          return;
        }
        state.comprobante.datos = null;
      })
      .addCase(fetchActividad.rejected, (state, action) => {
        const { cuentaCvuId, after } = action.meta.arg;
        if (cuentaCvuId !== state.cuentaPedida) return;
        state.paginando = false;
        if (after) {
          state.proximoCursor = null;
          return;
        }
        state.status = "failed";
        state.error = action.payload ?? null;
        state.errorForbidden = action.meta.forbidden ?? false;
      });
  },
});

export const selectHayMasActividad = (state) =>
  Boolean(state.actividad.proximoCursor);

export default actividadSlice.reducer;
