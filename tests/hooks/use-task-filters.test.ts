import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useTaskFilters } from "@/app/shared/hooks/use-task-filters";

vi.mock("@/app/shared/lib/cookies", () => ({
  getInitialFilterValues: () => ({
    statuses: ["todo", "inProgress", "done"],
    priorities: ["high", "medium", "low"],
    tags: [],
    search: "",
  }),
  getInitialPageValue: () => 1,
  setCookieValue: vi.fn(),
}));

import { setCookieValue } from "@/app/shared/lib/cookies";

describe("useTaskFilters", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(setCookieValue).mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns initial filter state", () => {
    const { result } = renderHook(() => useTaskFilters());
    expect(result.current.page).toBe(1);
    expect(result.current.selectedStatuses).toEqual(["todo", "inProgress", "done"]);
    expect(result.current.selectedPriorities).toEqual(["high", "medium", "low"]);
    expect(result.current.selectedTags).toEqual([]);
    expect(result.current.searchValue).toBe("");
    expect(result.current.pageSize).toBe(9);
  });

  it("toggleStatus adds and removes status", () => {
    const { result } = renderHook(() => useTaskFilters());

    act(() => result.current.toggleStatus("todo"));
    expect(result.current.selectedStatuses).toEqual(["inProgress", "done"]);

    act(() => result.current.toggleStatus("todo"));
    expect(result.current.selectedStatuses).toContain("todo");
  });

  it("toggleStatus resets page to 1", () => {
    const { result } = renderHook(() => useTaskFilters());

    act(() => result.current.setPage(3));
    act(() => result.current.toggleStatus("todo"));
    expect(result.current.page).toBe(1);
  });

  it("togglePriority adds and removes priority", () => {
    const { result } = renderHook(() => useTaskFilters());

    act(() => result.current.togglePriority("high"));
    expect(result.current.selectedPriorities).toEqual(["medium", "low"]);

    act(() => result.current.togglePriority("high"));
    expect(result.current.selectedPriorities).toContain("high");
  });

  it("resetFilters restores all defaults and resets page", () => {
    const { result } = renderHook(() => useTaskFilters());

    act(() => {
      result.current.toggleStatus("todo");
      result.current.togglePriority("low");
      result.current.setPage(5);
    });

    act(() => result.current.resetFilters());

    expect(result.current.selectedStatuses).toEqual(["todo", "inProgress", "done"]);
    expect(result.current.selectedPriorities).toEqual(["high", "medium", "low"]);
    expect(result.current.selectedTags).toEqual([]);
    expect(result.current.page).toBe(1);
  });

  it("addTagFilter adds unique tags and resets page", () => {
    const { result } = renderHook(() => useTaskFilters());

    act(() => result.current.setPage(2));
    act(() => result.current.addTagFilter("react"));
    expect(result.current.selectedTags).toEqual(["react"]);
    expect(result.current.page).toBe(1);

    act(() => result.current.addTagFilter("react"));
    expect(result.current.selectedTags).toEqual(["react"]);
  });

  it("debounces search value", () => {
    const { result } = renderHook(() => useTaskFilters());

    act(() => result.current.setSearchValue("test"));
    expect(result.current.debouncedSearch).toBe("");

    act(() => vi.advanceTimersByTime(400));
    expect(result.current.debouncedSearch).toBe("test");
  });

  it("persists page to cookie on change", () => {
    const { result } = renderHook(() => useTaskFilters());

    act(() => result.current.setPage(5));
    expect(setCookieValue).toHaveBeenCalledWith("tasks_page", "5");
  });
});
