import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "src/lib/axiosInstance";
import { unwrap } from "src/lib/apiResponse";
import { getApiErrorMessage } from "src/lib/apiError";
import {
  claveDeCampos,
  configDe,
  FLUJO_POR_CONDICION,
  STEP,
  TIPO_FLUJO,
} from "../lib/flujos";

const rutaDraft = (sujetoId) =>
  `/v1/onboarding/compliance/${encodeURIComponent(sujetoId)}/draft`;

export const fetchStepConfig = createAsyncThunk(
  "alta/fetchStepConfig",
  async ({ condicionLegal, step, tipoSocietario }, { rejectWithValue }) => {
    const { flujo, step: numero } = configDe(condicionLegal, step);
    try {
      const response = await axiosInstance.get(
        "/v1/onboarding/compliance/steps",
        {
          params: {
            flujo,
            step: numero,
            ...(tipoSocietario ? { tipo_societario: tipoSocietario } : {}),
          },
        }
      );
      const campos = unwrap(response);
      const esMapa =
        campos && typeof campos === "object" && !Array.isArray(campos);
      return {
        clave: claveDeCampos({ condicionLegal, step, tipoSocietario }),
        campos: esMapa ? campos : {},
      };
    } catch (error) {
      return rejectWithValue({ message: getApiErrorMessage(error) });
    }
  }
);

export const fetchDraft = createAsyncThunk(
  "alta/fetchDraft",
  async ({ sujetoId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/v1/onboarding/compliance/${encodeURIComponent(sujetoId)}/drafts`,
        { params: { form_type: TIPO_FLUJO } }
      );
      return unwrap(response) ?? null;
    } catch (error) {
      return rejectWithValue({
        status: error?.response?.status,
        message: getApiErrorMessage(error),
      });
    }
  }
);

export const iniciarAlta = createAsyncThunk(
  "alta/iniciar",
  async ({ sujetoId, condicionLegal }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(rutaDraft(sujetoId), {
        tipo_flujo: TIPO_FLUJO,
        step: STEP.CERO,
        value: { condicion_legal: condicionLegal },
      });
      return { condicionLegal, progreso: unwrap(response) };
    } catch (error) {
      return rejectWithValue({ message: getApiErrorMessage(error) });
    }
  }
);

export const guardarPaso = createAsyncThunk(
  "alta/guardarPaso",
  async (
    { sujetoId, condicionLegal, step, data, archivos, omitidos },
    { rejectWithValue }
  ) => {
    const flujo = FLUJO_POR_CONDICION[condicionLegal];
    const esMultipart =
      Boolean(archivos?.length) || Object.keys(omitidos ?? {}).length > 0;
    try {
      const response = esMultipart
        ? await axiosInstance.put(
            rutaDraft(sujetoId),
            cuerpoConArchivos({
              flujo,
              step,
              data,
              archivos: archivos ?? [],
              omitidos,
            })
          )
        : await axiosInstance.put(rutaDraft(sujetoId), { flujo, step, data });
      return { step, progreso: unwrap(response) };
    } catch (error) {
      return rejectWithValue({ step, message: getApiErrorMessage(error) });
    }
  }
);

const cuerpoConArchivos = ({ flujo, step, data, archivos, omitidos }) => {
  const form = new FormData();
  form.append("flujo", flujo);
  form.append("step", step);
  form.append("data", JSON.stringify(data ?? {}));
  if (omitidos && Object.keys(omitidos).length) {
    form.append("omitidos", JSON.stringify(omitidos));
  }
  archivos.forEach(({ codigo, file }) => form.append(codigo, file));
  return form;
};

export const fetchEstadoAlta = createAsyncThunk(
  "alta/fetchEstado",
  async ({ sujetoId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/v1/onboarding/compliance/${encodeURIComponent(sujetoId)}/status`
      );
      return unwrap(response) ?? null;
    } catch (error) {
      return rejectWithValue({ message: getApiErrorMessage(error) });
    }
  }
);
