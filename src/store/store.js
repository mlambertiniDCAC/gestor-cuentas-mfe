import { configureStore, combineReducers } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import accountReducer from "../features/account/store/accountSlice";
import actividadReducer from "../features/account/store/actividadSlice";
import paymentsReducer from "../features/payments/store/paymentsSlice";
import onboardingReducer from "../features/onboarding/store/onboardingSlice";
import altaReducer from "../features/onboarding/store/altaSlice";
import identidadReducer from "../features/onboarding/store/identidadSlice";
import { login, logout } from "../features/auth/authSlice";
import { registrar } from "../features/onboarding/store/onboardingActions";

const appReducer = combineReducers({
  auth: authReducer,
  account: accountReducer,
  actividad: actividadReducer,
  payments: paymentsReducer,
  onboarding: onboardingReducer,
  alta: altaReducer,
  identidad: identidadReducer,
});

export const rootReducer = (state, action) => {
  const reset =
    action.type === logout.fulfilled.type ||
    action.type === login.fulfilled.type ||
    action.type === registrar.fulfilled.type;
  return appReducer(reset ? { auth: state?.auth } : state, action);
};

export const store = configureStore({
  reducer: rootReducer,
  devTools: import.meta.env.DEV,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

export default store;
