import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "src/lib/axiosInstance";
import {
  getApiErrorMessage,
  getPermissionMotivo,
  isForbidden,
} from "src/lib/apiError";
import { unwrap } from "src/lib/apiResponse";
import { adaptActividad } from "../lib/actividadAdapter";

const adaptParte = (parte) => ({
  nombre: parte?.nombre ?? "",
  banco: parte?.plataforma ?? "",
});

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

export const fetchComprobante = createAsyncThunk(
  "actividad/comprobante",
  async ({ movimientoId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/v1/movimientos/${encodeURIComponent(movimientoId)}/comprobante`
      );
      const comprobante = unwrap(response) ?? {};
      return {
        idTransaccion: comprobante.idCoelsa ?? "",
        numeroOperacion:
          comprobante.numeroOperacion === null ||
          comprobante.numeroOperacion === undefined
            ? ""
            : String(comprobante.numeroOperacion),
        remitente: adaptParte(comprobante.remitente),
        destinatario: adaptParte(comprobante.destinatario),
      };
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  }
);
