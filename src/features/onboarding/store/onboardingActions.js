import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "src/lib/axiosInstance";
import { unwrap } from "src/lib/apiResponse";
import { getApiErrorMessage } from "src/lib/apiError";

export const adaptSujetos = (payload) => {
  const lista = Array.isArray(payload) ? payload : [];
  return lista
    .filter((item) => item && item.sujetoId != null)
    .map(({ sujetoId, estado }) => ({
      sujetoId: String(sujetoId),
      estado: typeof estado === "string" ? estado : null,
    }));
};

export const registrar = createAsyncThunk(
  "onboarding/registrar",
  async ({ mail, nombre, apellido, sujetoId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/v1/auth/onboarding", {
        mail,
        sujetoId,
        nombre,
        apellido,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message: getApiErrorMessage(error),
        sujetoAjeno: error?.response?.status === 403,
      });
    }
  }
);

export const fetchSujetos = createAsyncThunk(
  "onboarding/fetchSujetos",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/v1/onboarding/compliance");
      return adaptSujetos(unwrap(response));
    } catch (error) {
      return rejectWithValue({ message: getApiErrorMessage(error) });
    }
  }
);
