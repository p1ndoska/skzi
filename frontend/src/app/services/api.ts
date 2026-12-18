import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import type { RootState } from "@/store";
import { logout, markPasswordChangeRequired } from "@/features/user/userSlice";

export const BASE_URL = import.meta.env.VITE_API_URL || "";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${BASE_URL}/api`,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set("authorization", `Bearer ${token}`);
    return headers;
  },
});

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extra) => {
  const result = await rawBaseQuery(args, api, extra);
  if (result.error?.status === 401 && (api.getState() as RootState).auth.token) {
    api.dispatch(logout());
  }
  if (result.error?.status === 403 && typeof result.error.data === "object" && result.error.data !== null) {
    const data = result.error.data as { mustChangePassword?: boolean; passwordExpired?: boolean };
    if (data.mustChangePassword) {
      api.dispatch(markPasswordChangeRequired({ passwordExpired: Boolean(data.passwordExpired) }));
    }
  }
  return result;
};

export const api = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: ["Auth", "Skzi", "Users"],
  endpoints: (builder) => ({
    getHealth: builder.query<{ status: string; database: string }, void>({
      query: () => "/health",
    }),
  }),
});

export const { useGetHealthQuery } = api;
