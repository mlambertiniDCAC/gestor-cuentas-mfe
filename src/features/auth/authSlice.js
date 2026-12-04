import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../lib/axiosInstance";
import { authStorage } from "../../lib/authStorage";
import {
  getApiErrorMessage,
  isContrasenaPendienteError,
  isLinkDeContrasenaMuertoError,
  isMissingPspIdentityError,
} from "../../lib/apiError";
import { fetchMyAccounts } from "../account/store/accountActions";
import { fetchSujetos, registrar } from "../onboarding/store/onboardingActions";
import { pickSujetoActivo } from "../onboarding/lib/estados";

export const login = createAsyncThunk(
  "auth/login",
  async ({ mail, password }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/v1/auth/login", {
        mail,
        password,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message: getApiErrorMessage(error),
        needsOnboarding: isMissingPspIdentityError(error),
        contrasenaPendiente: isContrasenaPendienteError(error),
      });
    }
  }
);

export const verificarLinkDeContrasena = createAsyncThunk(
  "auth/verificarLinkDeContrasena",
  async (token, { rejectWithValue }) => {
    try {
      await axiosInstance.get("/v1/auth/setear-contrasena", {
        params: { token },
      });
      return true;
    } catch (error) {
      return rejectWithValue({ message: getApiErrorMessage(error) });
    }
  }
);

export const setearContrasena = createAsyncThunk(
  "auth/setearContrasena",
  async ({ token, mail, password }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/v1/auth/setear-contrasena", {
        token,
        mail,
        password,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message: getApiErrorMessage(error),
        linkMuerto: isLinkDeContrasenaMuertoError(error),
      });
    }
  }
);

export const reenviarLinkDeContrasena = createAsyncThunk(
  "auth/reenviarLinkDeContrasena",
  async (mail) => {
    await axiosInstance
      .post("/v1/auth/setear-contrasena/reenviar", { mail })
      .catch(() => null);
    return true;
  }
);

export const logout = createAsyncThunk("auth/logout", async () => {
  await axiosInstance.post("/v1/auth/logout").catch(() => null);
});

const initialState = {
  token: authStorage.getToken(),
  sujetoId: authStorage.getSujetoId(),
  status: "idle",
  error: null,
  needsOnboarding: false,
  sesionEnOnboarding: false,
  contrasenaPendiente: false,
  linkStatus: "idle",
  linkError: null,
  setearStatus: "idle",
  setearError: null,
  reenvioEnviado: false,
  tokenDeContrasena: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    markOnboarding: (state) => {
      state.sesionEnOnboarding = true;
    },
    guardarTokenDeContrasena: (state, action) => {
      if (state.tokenDeContrasena) return;
      state.tokenDeContrasena = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.needsOnboarding = false;
        state.contrasenaPendiente = false;
        state.reenvioEnviado = false;
      })
      .addCase(login.fulfilled, (state, action) => {
        const { token } = action.payload;
        authStorage.setToken(token);
        authStorage.setSujetoId(null);
        state.token = token;
        state.sujetoId = null;
        state.status = "idle";
        state.sesionEnOnboarding = false;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message ?? null;
        state.needsOnboarding = Boolean(action.payload?.needsOnboarding);
        state.contrasenaPendiente = Boolean(
          action.payload?.contrasenaPendiente
        );
      })
      .addCase(verificarLinkDeContrasena.pending, (state) => {
        state.linkStatus = "loading";
        state.linkError = null;
      })
      .addCase(verificarLinkDeContrasena.fulfilled, (state) => {
        state.linkStatus = "valido";
      })
      .addCase(verificarLinkDeContrasena.rejected, (state, action) => {
        state.linkStatus = "invalido";
        state.linkError = action.payload?.message ?? null;
      })
      .addCase(setearContrasena.pending, (state) => {
        state.setearStatus = "loading";
        state.setearError = null;
      })
      .addCase(setearContrasena.fulfilled, (state, action) => {
        const { token } = action.payload;
        authStorage.setToken(token);
        authStorage.setSujetoId(null);
        state.token = token;
        state.sujetoId = null;
        state.setearStatus = "idle";
        state.setearError = null;
        state.status = "idle";
        state.error = null;
        state.contrasenaPendiente = false;
        state.sesionEnOnboarding = false;
      })
      .addCase(setearContrasena.rejected, (state, action) => {
        state.setearStatus = "failed";
        state.setearError = action.payload?.message ?? null;
        if (action.payload?.linkMuerto) {
          state.linkStatus = "invalido";
          state.linkError = action.payload?.message ?? null;
        }
      })
      .addCase(reenviarLinkDeContrasena.fulfilled, (state) => {
        state.reenvioEnviado = true;
      })
      .addCase(logout.fulfilled, (state) => {
        authStorage.clear();
        state.token = null;
        state.sujetoId = null;
        state.status = "idle";
        state.error = null;
        state.needsOnboarding = false;
        state.sesionEnOnboarding = false;
      })
      .addCase(registrar.fulfilled, (state, action) => {
        const { token, sujetoId } = action.payload;
        authStorage.setToken(token);
        authStorage.setSujetoId(sujetoId ?? null);
        state.token = token;
        state.sujetoId = sujetoId ?? null;
        state.status = "idle";
        state.error = null;
        state.needsOnboarding = false;
        state.sesionEnOnboarding = false;
      })
      .addCase(fetchSujetos.fulfilled, (state, action) => {
        const sujetoId = pickSujetoActivo(action.payload)?.sujetoId ?? null;
        authStorage.setSujetoId(sujetoId);
        state.sujetoId = sujetoId;
      })
      .addCase(fetchMyAccounts.rejected, (state, action) => {
        if (action.payload?.onboarding) {
          state.sesionEnOnboarding = true;
        }
      });
  },
});

export const { markOnboarding, guardarTokenDeContrasena } = authSlice.actions;
export default authSlice.reducer;
