import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Task, Tag, TaskPriority, TaskStatus } from "@/app/entities/types";

export type GetTasksParams = {
  page: number;
  limit: number;
  sortBy?: "createdAt" | "deadline";
  sortOrder?: "asc" | "desc";
  statuses?: TaskStatus[];
  priorities?: TaskPriority[];
  tags?: string[];
  search?: string;
};

export type PaginatedTasks = {
  items: Task[];
  total: number;
};

export type UpdateTaskStatusPayload = {
  id: string;
  status: TaskStatus;
};

export type UpdateTaskPriorityPayload = {
  id: string;
  priority: TaskPriority;
};

export type DeleteTaskPayload = {
  id: string;
};

export type CreateTaskPayload = Omit<Task, "id">;

export type CreateTagPayload = {
  name: string;
};

export type UpdateTaskPayload = {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string;
  tags: string[];
  updatedAt: string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE_URL }),
  tagTypes: ["Task", "Tag"],
  endpoints: (builder) => ({
    getTasks: builder.query<PaginatedTasks, GetTasksParams>({
      query: ({ page, limit, sortBy, sortOrder, statuses = [], priorities = [], tags = [], search }) => {
        const searchParams = new URLSearchParams();
        searchParams.set("_page", String(page));
        searchParams.set("_limit", String(limit));
        if (sortBy) {
          searchParams.set("_sort", sortBy);
          searchParams.set("_order", sortOrder ?? "asc");
        }
        statuses.forEach((status) => searchParams.append("status", status));
        priorities.forEach((priority) => searchParams.append("priority", String(priority)));
        // json-server: each `tags_like` is a separate RegExp match on `tags` stringified; multiple params combine with OR.
        tags.forEach((tagId) => searchParams.append("tags_like", tagId));
        if (search && search.trim()) {
          searchParams.set("title_like", search.trim());
        }
        return {
          url: `/tasks?${searchParams.toString()}`,
        };
      },
      transformResponse: (response: Task[], meta): PaginatedTasks => {
        const totalHeader = meta?.response?.headers.get("X-Total-Count");
        return {
          items: response,
          total: totalHeader ? Number(totalHeader) : response.length,
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((task) => ({ type: "Task" as const, id: task.id })),
              { type: "Task" as const, id: "LIST" },
            ]
          : [{ type: "Task" as const, id: "LIST" }],
    }),

    getTaskById: builder.query<Task, string>({
      query: (id) => `/tasks/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Task", id }],
    }),

    updateTaskStatus: builder.mutation<Task, UpdateTaskStatusPayload>({
      query: ({ id, status }) => ({
        url: `/tasks/${id}`,
        method: "PATCH",
        body: { status, updatedAt: new Date().toISOString() },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Task", id },
        { type: "Task", id: "LIST" },
      ],
    }),
    updateTaskPriority: builder.mutation<Task, UpdateTaskPriorityPayload>({
      query: ({ id, priority }) => ({
        url: `/tasks/${id}`,
        method: "PATCH",
        body: { priority, updatedAt: new Date().toISOString() },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Task", id },
        { type: "Task", id: "LIST" },
      ],
    }),
    createTask: builder.mutation<Task, CreateTaskPayload>({
      query: (payload) => ({
        url: "/tasks",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: [{ type: "Task", id: "LIST" }],
    }),
    updateTask: builder.mutation<Task, UpdateTaskPayload>({
      query: ({ id, ...payload }) => ({
        url: `/tasks/${id}`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Task", id },
        { type: "Task", id: "LIST" },
      ],
    }),
    deleteTask: builder.mutation<void, DeleteTaskPayload>({
      query: ({ id }) => ({
        url: `/tasks/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Task", id },
        { type: "Task", id: "LIST" },
      ],
    }),
    createTag: builder.mutation<Tag, CreateTagPayload>({
      query: (payload) => ({
        url: "/tags",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: [{ type: "Tag", id: "LIST" }],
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
  useUpdateTaskStatusMutation,
  useUpdateTaskPriorityMutation,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useGetTagsQuery,
  useCreateTagMutation,
} = api;
