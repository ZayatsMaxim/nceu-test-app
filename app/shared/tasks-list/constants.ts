import type { StatusChipSelectOption } from "@/app/components/status-chip-select";
import type { TaskPriority, TaskStatus } from "@/app/entities/types";

/** For Zod `z.enum` and anywhere a readonly tuple is required. */
export const TASK_STATUS_VALUES = ["todo", "inProgress", "done"] as const satisfies readonly TaskStatus[];

export const STATUS_OPTIONS: TaskStatus[] = [...TASK_STATUS_VALUES];
export const PRIORITY_OPTIONS: TaskPriority[] = [1, 2, 3];

export const SORT_OPTIONS = [
  "createdAt_desc",
  "createdAt_asc",
  "deadline_asc",
  "deadline_desc",
  "priority_asc",
  "priority_desc",
] as const;

export const SORT_COOKIE_KEY = "tasks_sort";
export const FILTERS_COOKIE_KEY = "tasks_filters";

/** Page size for the tasks grid / API list request. */
export const TASK_LIST_PAGE_SIZE = 9;

export const statusLabelMap: Record<TaskStatus, string> = {
  todo: "To do",
  inProgress: "In progress",
  done: "Done",
};

export const priorityLabelMap: Record<TaskPriority, string> = {
  1: "High",
  2: "Medium",
  3: "Low",
};

export const PRIORITY_RADIO_OPTIONS: Array<{ value: TaskPriority; label: string }> = PRIORITY_OPTIONS.map(
  (value) => ({ value, label: priorityLabelMap[value] })
);

export const STATUS_CHIP_SELECT_OPTIONS: Array<StatusChipSelectOption & { value: TaskStatus }> = [
  { value: "todo", label: "To do" },
  { value: "inProgress", label: "In progress", color: "primary.main" },
  { value: "done", label: "Done", color: "success.main" },
];

export const PRIORITY_CHIP_SELECT_OPTIONS: Array<StatusChipSelectOption & { value: string }> = [
  { value: "1", label: "High", color: "error.main" },
  { value: "2", label: "Medium", color: "warning.main" },
  { value: "3", label: "Low", color: "success.main" },
];
