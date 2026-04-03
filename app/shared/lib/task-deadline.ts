import type { TaskStatus } from "@/app/entities/types";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function formatDeadlineDate(deadlineDate: Date, locale = "en-GB"): string {
  return deadlineDate.toLocaleDateString(locale);
}

/** Calendar-day difference: deadline (date only) vs today (date only). Positive = deadline in the future. */
export function calendarDaysDiffDeadlineFromToday(deadlineStart: Date, todayStart: Date): number {
  return Math.ceil((deadlineStart.getTime() - todayStart.getTime()) / MS_PER_DAY);
}

export type TaskDeadlineCheckInput = {
  deadlineIso: string;
  status: TaskStatus;
  /** For tests; defaults to `new Date()`. */
  now?: Date;
};

export type TaskDeadlineCheckResult = {
  deadlineDate: Date;
  deadlineStart: Date;
  todayStart: Date;
  now: Date;
  status: TaskStatus;
  isDone: boolean;
  isOverdue: boolean;
  isDueToday: boolean;
};

/** Compares deadline calendar day vs today for overdue / due today (ignores time-of-day). */
export function checkTaskDeadline(input: TaskDeadlineCheckInput): TaskDeadlineCheckResult {
  const now = input.now ?? new Date();
  const deadlineDate = new Date(input.deadlineIso);
  const todayStart = startOfLocalDay(now);
  const deadlineStart = startOfLocalDay(deadlineDate);
  const isDone = input.status === "done";
  const active = !isDone;
  const isOverdue = active && deadlineStart < todayStart;
  const isDueToday = active && deadlineStart.getTime() === todayStart.getTime();
  return {
    deadlineDate,
    deadlineStart,
    todayStart,
    now,
    status: input.status,
    isDone,
    isOverdue,
    isDueToday,
  };
}

/**
 * Whole-day count from deadline instant to `now` (not calendar buckets).
 * Used for card tooltip copy when the task is overdue by calendar-day rules.
 */
export function wholeDaysSinceDeadlineInstant(deadlineDate: Date, now: Date): number {
  return Math.ceil((now.getTime() - deadlineDate.getTime()) / MS_PER_DAY);
}

/** Sidebar/detail line: relative to today by calendar day. `null` when task is done. */
export function getDeadlineDeltaLabel(
  deadlineStart: Date,
  todayStart: Date,
  status: TaskStatus
): string | null {
  if (status === "done") {
    return null;
  }
  const diffDays = calendarDaysDiffDeadlineFromToday(deadlineStart, todayStart);
  if (diffDays > 0) {
    return `${diffDays} day(s) left`;
  }
  if (diffDays < 0) {
    return `${Math.abs(diffDays)} day(s) overdue`;
  }
  return "due today";
}

export function overdueCardTooltip(overdueDays: number, dateLabel: string): string {
  return `Task is overdue by ${overdueDays} day(s) since ${dateLabel}`;
}

export function dueTodayCardTooltip(dateLabel: string): string {
  return `Deadline for this task is today: ${dateLabel}`;
}
