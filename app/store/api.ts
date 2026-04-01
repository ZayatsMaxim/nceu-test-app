import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Task, Tag } from "@/app/entities/types";

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "http://localhost:3001" }),
  tagTypes: ["Task", "Tag"],
  endpoints: (builder) => ({
    getTasks: builder.query<Task[], void>({
      query: () => "/tasks",
      providesTags: (result) =>
        result
          ? [
              ...result.map((task) => ({ type: "Task" as const, id: task.id })),
              { type: "Task" as const, id: "LIST" },
            ]
          : [{ type: "Task" as const, id: "LIST" }],
    }),

    getTaskById: builder.query<Task, string>({
      query: (id) => `/tasks/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Task", id }],
    }),

    getTags: builder.query<Tag[], void>({
      query: () => "/tags",
      providesTags: (result) =>
        result
          ? [
              ...result.map((tag) => ({ type: "Tag" as const, id: tag.id })),
              { type: "Tag" as const, id: "LIST" },
            ]
          : [{ type: "Tag" as const, id: "LIST" }],
    }),

  }),
});

export const {
  useGetTasksQuery,
  useGetTaskByIdQuery,
  useGetTagsQuery,
} = api;
