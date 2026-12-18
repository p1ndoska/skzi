import { api } from "./api";
import type { User } from "@/features/user/userSlice";

export interface CreateUserInput {
  username: string;
  password: string;
  role: "USER" | "ADMIN";
}

export const usersApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<User[], void>({
      query: () => "/users",
      providesTags: ["Users"],
    }),
    createUser: builder.mutation<User, CreateUserInput>({
      query: (body) => ({ url: "/users", method: "POST", body }),
      invalidatesTags: ["Users"],
    }),
    deleteUser: builder.mutation<{ ok: boolean }, number>({
      query: (id) => ({ url: `/users/${id}`, method: "DELETE" }),
      invalidatesTags: ["Users"],
    }),
  }),
});

export const { useGetUsersQuery, useCreateUserMutation, useDeleteUserMutation } = usersApi;
