import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type AuthState = {
  isAuthenticated: boolean;
  email: string;
  phone: string;
  displayName: string;
  username: string;
  avatar: string;
  authMode: "email" | "mobile";
  error: string | null;
};
const initialState: AuthState = {
  isAuthenticated: false,
  email: "",
  phone: "",
  displayName: "",
  username: "",
  avatar: "",
  authMode: "email",
  error: null,
};
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthMode(state, action: PayloadAction<"email" | "mobile">) {
      state.authMode = action.payload;
      state.error = null;
    },
    setEmail(state, action: PayloadAction<string>) {
      state.email = action.payload;
      state.error = null;
    },
    setPhone(state, action: PayloadAction<string>) {
      state.phone = action.payload;
      state.error = null;
    },
    setProfile(
      state,
      action: PayloadAction<{
        displayName: string;
        username: string;
        avatar?: string;
      }>,
    ) {
      state.displayName = action.payload.displayName;
      state.username = action.payload.username;
      if (action.payload.avatar !== undefined)
        state.avatar = action.payload.avatar;
    },
    signIn(state) {
      state.isAuthenticated = true;
      state.error = null;
    },
    signOut(state) {
      state.isAuthenticated = false;
    },
    setAuthError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});
export const {
  setAuthMode,
  setEmail,
  setPhone,
  setProfile,
  signIn,
  signOut,
  setAuthError,
} = authSlice.actions;
export default authSlice.reducer;
