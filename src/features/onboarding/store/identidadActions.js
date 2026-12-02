import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "src/lib/axiosInstance";
import { unwrap } from "src/lib/apiResponse";
import { getApiErrorMessage } from "src/lib/apiError";

export const fetchEstadoIdentidad = createAsyncThunk(
  "identidad/fetchEstado",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/v1/identidad/me");
      return unwrap(response) ?? {};
    } catch (error) {
      return rejectWithValue({ message: getApiErrorMessage(error) });
    }
  }
);

export const validarIdentidad = createAsyncThunk(
  "identidad/validar",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/v1/identidad/validar", {});
      return unwrap(response) ?? {};
    } catch (error) {
      return rejectWithValue({
        message: getApiErrorMessage(error),
        yaValidada: error?.response?.status === 409,
      });
    }
  }
);
