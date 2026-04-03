import { describe, it, expect } from "vitest";
import {
  startOfLocalDay,
  formatDeadlineDate,
  calendarDaysDiffDeadlineFromToday,
  checkTaskDeadline,
  wholeDaysSinceDeadlineInstant,
  getDeadlineDeltaLabel,
  overdueCardTooltip,
  dueTodayCardTooltip,
} from "@/app/shared/lib/task-deadline";

describe("startOfLocalDay", () => {
  it("zeroes out hours, minutes, seconds, ms", () => {
    const d = new Date(2025, 5, 15, 14, 30, 45, 123);
    const result = startOfLocalDay(d);
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
    expect(result.getMilliseconds()).toBe(0);
    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(5);
    expect(result.getDate()).toBe(15);
  });
});

describe("formatDeadlineDate", () => {
  it("formats date using en-GB locale by default", () => {
    const d = new Date(2025, 0, 5);
    const result = formatDeadlineDate(d);
    expect(result).toBe("05/01/2025");
  });

  it("respects custom locale", () => {
    const d = new Date(2025, 0, 5);
    const result = formatDeadlineDate(d, "en-US");
    expect(result).toBe("1/5/2025");
  });
});

describe("calendarDaysDiffDeadlineFromToday", () => {
  it("returns positive when deadline is in the future", () => {
    const today = new Date(2025, 5, 10);
    const deadline = new Date(2025, 5, 13);
    expect(calendarDaysDiffDeadlineFromToday(deadline, today)).toBe(3);
  });

  it("returns 0 when same day", () => {
    const day = new Date(2025, 5, 10);
    expect(calendarDaysDiffDeadlineFromToday(day, day)).toBe(0);
  });

  it("returns negative when deadline is in the past", () => {
    const today = new Date(2025, 5, 10);
    const deadline = new Date(2025, 5, 7);
    expect(calendarDaysDiffDeadlineFromToday(deadline, today)).toBe(-3);
  });
});

describe("checkTaskDeadline", () => {
  const now = new Date(2025, 5, 10, 12, 0, 0);

  it("detects overdue for active task with past deadline", () => {
    const result = checkTaskDeadline({
      deadlineIso: "2025-06-08",
      status: "todo",
      now,
    });
    expect(result.isOverdue).toBe(true);
    expect(result.isDueToday).toBe(false);
    expect(result.isDone).toBe(false);
  });

  it("detects due today for active task", () => {
    const result = checkTaskDeadline({
      deadlineIso: "2025-06-10",
      status: "inProgress",
      now,
    });
    expect(result.isOverdue).toBe(false);
    expect(result.isDueToday).toBe(true);
  });

  it("returns no flags for future deadline", () => {
    const result = checkTaskDeadline({
      deadlineIso: "2025-06-15",
      status: "todo",
      now,
    });
    expect(result.isOverdue).toBe(false);
    expect(result.isDueToday).toBe(false);
  });

  it("ignores overdue for done tasks", () => {
    const result = checkTaskDeadline({
      deadlineIso: "2025-06-01",
      status: "done",
      now,
    });
    expect(result.isOverdue).toBe(false);
    expect(result.isDueToday).toBe(false);
    expect(result.isDone).toBe(true);
  });
});

describe("wholeDaysSinceDeadlineInstant", () => {
  it("returns number of whole days since deadline", () => {
    const deadline = new Date(2025, 5, 8, 0, 0, 0);
    const now = new Date(2025, 5, 10, 12, 0, 0);
    expect(wholeDaysSinceDeadlineInstant(deadline, now)).toBe(3);
  });

  it("returns 1 for same-day but later time", () => {
    const deadline = new Date(2025, 5, 10, 0, 0, 0);
    const now = new Date(2025, 5, 10, 6, 0, 0);
    expect(wholeDaysSinceDeadlineInstant(deadline, now)).toBe(1);
  });
});

describe("getDeadlineDeltaLabel", () => {
  it("returns days left for future deadline", () => {
    const today = new Date(2025, 5, 10);
    const deadline = new Date(2025, 5, 13);
    expect(getDeadlineDeltaLabel(deadline, today, "todo")).toBe("3 day(s) left");
  });

  it("returns days overdue for past deadline", () => {
    const today = new Date(2025, 5, 10);
    const deadline = new Date(2025, 5, 7);
    expect(getDeadlineDeltaLabel(deadline, today, "inProgress")).toBe("3 day(s) overdue");
  });

  it("returns 'due today' for same day", () => {
    const day = new Date(2025, 5, 10);
    expect(getDeadlineDeltaLabel(day, day, "todo")).toBe("due today");
  });

  it("returns null for done tasks", () => {
    const day = new Date(2025, 5, 10);
    expect(getDeadlineDeltaLabel(day, day, "done")).toBeNull();
  });
});

describe("tooltip helpers", () => {
  it("overdueCardTooltip formats correctly", () => {
    expect(overdueCardTooltip(3, "08/06/2025")).toBe(
      "Task is overdue by 3 day(s) since 08/06/2025",
    );
  });

  it("dueTodayCardTooltip formats correctly", () => {
    expect(dueTodayCardTooltip("10/06/2025")).toBe(
      "Deadline for this task is today: 10/06/2025",
    );
  });
});
