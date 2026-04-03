import type { StatusChipSelectOption } from "@/app/components/ui/status-chip-select";
import type { TaskPriority, TaskStatus } from "@/app/entities/types";

/** For Zod `z.enum` and anywhere a readonly tuple is required. */
export const TASK_STATUS_VALUES = ["todo", "inProgress", "done"] as const satisfies readonly TaskStatus[];

export const STATUS_OPTIONS: TaskStatus[] = [...TASK_STATUS_VALUES];
export const TASK_PRIORITY_VALUES = ["high", "medium", "low"] as const satisfies readonly TaskPriority[];
export const PRIORITY_OPTIONS: TaskPriority[] = [...TASK_PRIORITY_VALUES];

export const SORT_OPTIONS = [
  "createdAt_desc",
  "createdAt_asc",
  "deadline_asc",
  "deadline_desc",
] as const;

export const SORT_COOKIE_KEY = "tasks_sort";
export const FILTERS_COOKIE_KEY = "tasks_filters";
export const PAGE_COOKIE_KEY = "tasks_page";

/** Page size for the tasks grid / API list request. */
export const TASK_LIST_PAGE_SIZE = 9;

export const statusLabelMap: Record<TaskStatus, string> = {
  todo: "To do",
  inProgress: "In progress",
  done: "Done",
};

export const priorityLabelMap: Record<TaskPriority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const PRIORITY_RADIO_OPTIONS: Array<{ value: TaskPriority; label: string }> = PRIORITY_OPTIONS.map(
  (value) => ({ value, label: priorityLabelMap[value] })
);

export const STATUS_CHIP_SELECT_OPTIONS: Array<StatusChipSelectOption & { value: TaskStatus }> = [
  { value: "todo", label: "To do" },
  { value: "inProgress", label: "In progress", color: "primary.main" },
  { value: "done", label: "Done", color: "success.main" },
];

export const PRIORITY_CHIP_SELECT_OPTIONS: Array<StatusChipSelectOption & { value: TaskPriority }> = [
  { value: "high", label: "High", color: "error.main" },
  { value: "medium", label: "Medium", color: "warning.main" },
  { value: "low", label: "Low", color: "success.main" },
];

export const TASK_MUTATION_MESSAGES = {
  statusUpdateError: "Failed to update status. Please try again.",
  priorityUpdateError: "Failed to update priority. Please try again.",
  deleteError: "Failed to delete task. Please try again.",
} as const;
