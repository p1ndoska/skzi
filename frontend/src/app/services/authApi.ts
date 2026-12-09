import { api } from "./api";
import type { User } from "@/features/user/userSlice";

interface AuthResponse {
  token: string;
  user: User;
}

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, { email: string; password: string }>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
    changePassword: builder.mutation<
      AuthResponse,
      { currentPassword: string; newPassword: string; confirmPassword: string }
    >({
      query: (body) => ({ url: "/auth/change-password", method: "POST", body }),
    }),
  }),
});

export const { useLoginMutation, useChangePasswordMutation } = authApi;
