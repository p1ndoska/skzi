import { api } from "./api";

export interface SkziRecord {
  id: number;
  employeeName: string;
  positionDepartment: string;
  carrierType: string;
  carrierNumber: string;
  softwareVersion: string;
  certExpirationDate: string | null;
  purpose: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface SkziRecordInput {
  employeeName: string;
  positionDepartment: string;
  carrierType: string;
  carrierNumber: string;
  softwareVersion: string;
  certExpirationDate: string | null;
  purpose: string;
  note: string;
}

export interface SkziListResponse {
  items: SkziRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const skziApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getSkziRecords: builder.query<SkziListResponse, { page: number; limit?: number }>({
      query: ({ page, limit = 10 }) => `/skzi?page=${page}&limit=${limit}`,
      providesTags: ["Skzi"],
    }),
    createSkziRecord: builder.mutation<SkziRecord, SkziRecordInput>({
      query: (body) => ({ url: "/skzi", method: "POST", body }),
      invalidatesTags: ["Skzi"],
    }),
    updateSkziRecord: builder.mutation<SkziRecord, { id: number; data: SkziRecordInput }>({
      query: ({ id, data }) => ({ url: `/skzi/${id}`, method: "PUT", body: data }),
      invalidatesTags: ["Skzi"],
    }),
    deleteSkziRecord: builder.mutation<{ ok: boolean }, number>({
      query: (id) => ({ url: `/skzi/${id}`, method: "DELETE" }),
      invalidatesTags: ["Skzi"],
    }),
  }),
});

export const {
  useGetSkziRecordsQuery,
  useCreateSkziRecordMutation,
  useUpdateSkziRecordMutation,
  useDeleteSkziRecordMutation,
} = skziApi;
