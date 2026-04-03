import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useTaskSort } from "@/app/shared/hooks/use-task-sort";

vi.mock("@/app/shared/lib/cookies", () => ({
  getInitialSortValue: () => "deadline_asc",
  setCookieValue: vi.fn(),
}));

import { setCookieValue } from "@/app/shared/lib/cookies";

describe("useTaskSort", () => {
  beforeEach(() => {
    vi.mocked(setCookieValue).mockClear();
  });

  it("returns initial sort state", () => {
    const { result } = renderHook(() => useTaskSort());
    expect(result.current.sortValue).toBe("deadline_asc");
    expect(result.current.sortBy).toBe("deadline");
    expect(result.current.sortOrder).toBe("asc");
  });

  it("updates sort value and persists to cookie", () => {
    const { result } = renderHook(() => useTaskSort());

    act(() => result.current.setSortValue("createdAt_desc"));

    expect(result.current.sortValue).toBe("createdAt_desc");
    expect(result.current.sortBy).toBe("createdAt");
    expect(result.current.sortOrder).toBe("desc");
    expect(setCookieValue).toHaveBeenCalledWith("tasks_sort", "createdAt_desc");
  });
});
