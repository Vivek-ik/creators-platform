import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import bookingsReducer from "../features/bookings/bookingsSlice";

export const store = configureStore({
  reducer: { auth: authReducer, bookings: bookingsReducer },
  devTools: import.meta.env.DEV
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;