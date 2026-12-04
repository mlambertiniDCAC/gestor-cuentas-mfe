import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "src/lib/axiosInstance";
import {
  getApiErrorMessage,
  getPermissionMotivo,
  isForbidden,
} from "src/lib/apiError";
import { adaptActividad } from "../lib/actividadAdapter";

export const RUTA_ACTIVIDAD = "/v1/movimientos/actividad/listados";

export const PAGINA = 20;

export const fetchActividad = createAsyncThunk(
  "actividad/fetch",
  async ({ cuentaCvuId, after = null }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(RUTA_ACTIVIDAD, {
        params: {
          cuentaCvuId,
          limit: PAGINA,
          ...(after ? { after } : {}),
        },
      });
      const cuerpo = response?.data ?? {};
      const items = Array.isArray(cuerpo.data) ? cuerpo.data : [];
      return {
        items: items.map(adaptActividad),
        proximoCursor: cuerpo.next_cursor ?? null,
      };
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error), {
        motivo: getPermissionMotivo(error),
        forbidden: isForbidden(error),
      });
    }
  }
);
