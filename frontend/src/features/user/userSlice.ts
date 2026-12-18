import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface User {
  id: number;
  username: string;
  email?: string | null;
  avatarUrl?: string | null;
  role: "ADMIN" | "USER";
  mustChangePassword: boolean;
  passwordExpired?: boolean;
  passwordChangedAt?: string | null;
  passwordExpiresAt?: string | null;
  lastLoginAt?: string | null;
  createdAt?: string | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
}

const storedUser = (() => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
})();

const initialState: AuthState = {
  user: storedUser,
  token: localStorage.getItem("token"),
};

const userSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem("token", action.payload.token);
      localStorage.setItem("user", JSON.stringify(action.payload.user));
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      localStorage.setItem("user", JSON.stringify(action.payload));
    },
    markPasswordChangeRequired: (state, action: PayloadAction<{ passwordExpired: boolean }>) => {
      if (state.user) {
        state.user.mustChangePassword = true;
        state.user.passwordExpired = action.payload.passwordExpired;
        localStorage.setItem("user", JSON.stringify(state.user));
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
  },
});

export const { setCredentials, setUser, markPasswordChangeRequired, logout } = userSlice.actions;
export default userSlice.reducer;
