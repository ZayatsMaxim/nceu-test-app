import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useTaskQuickActions } from "@/app/shared/hooks/use-task-quick-actions";

const runWithAlert = vi.fn(async (opts: { execute: () => Promise<unknown> }) => {
  await opts.execute();
  return true;
});

vi.mock("@/app/shared/hooks/use-mutation-with-alert", () => ({
  useMutationWithAlert: () => runWithAlert,
}));

const unwrapStatus = vi.fn().mockResolvedValue({});
const unwrapPriority = vi.fn().mockResolvedValue({});
const updateTaskStatus = vi.fn(() => ({ unwrap: unwrapStatus }));
const updateTaskPriority = vi.fn(() => ({ unwrap: unwrapPriority }));

vi.mock("@/app/store/api", () => ({
  useUpdateTaskStatusMutation: () => [updateTaskStatus, { isLoading: false }],
  useUpdateTaskPriorityMutation: () => [updateTaskPriority, { isLoading: false }],
}));

const task = {
  id: "t1",
  status: "todo" as const,
  priority: "medium" as const,
};

describe("useTaskQuickActions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does nothing when task is null", async () => {
    const { result } = renderHook(() => useTaskQuickActions(null));

    await act(async () => {
      await result.current.handleStatusChange("inProgress");
      await result.current.handlePriorityChange("high");
    });

    expect(updateTaskStatus).not.toHaveBeenCalled();
    expect(updateTaskPriority).not.toHaveBeenCalled();
    expect(runWithAlert).not.toHaveBeenCalled();
  });

  it("does nothing when status is unchanged", async () => {
    const { result } = renderHook(() => useTaskQuickActions(task));

    await act(async () => {
      await result.current.handleStatusChange("todo");
    });

    expect(updateTaskStatus).not.toHaveBeenCalled();
    expect(runWithAlert).not.toHaveBeenCalled();
  });

  it("does nothing when priority is unchanged", async () => {
    const { result } = renderHook(() => useTaskQuickActions(task));

    await act(async () => {
      await result.current.handlePriorityChange("medium");
    });

    expect(updateTaskPriority).not.toHaveBeenCalled();
    expect(runWithAlert).not.toHaveBeenCalled();
  });

  it("calls updateTaskStatus via runWithAlert when status changes", async () => {
    const { result } = renderHook(() => useTaskQuickActions(task));

    await act(async () => {
      await result.current.handleStatusChange("inProgress");
    });

    expect(runWithAlert).toHaveBeenCalledOnce();
    expect(updateTaskStatus).toHaveBeenCalledWith({ id: "t1", status: "inProgress" });
    expect(unwrapStatus).toHaveBeenCalled();
  });

  it("calls updateTaskPriority via runWithAlert when priority changes", async () => {
    const { result } = renderHook(() => useTaskQuickActions(task));

    await act(async () => {
      await result.current.handlePriorityChange("high");
    });

    expect(runWithAlert).toHaveBeenCalledOnce();
    expect(updateTaskPriority).toHaveBeenCalledWith({ id: "t1", priority: "high" });
    expect(unwrapPriority).toHaveBeenCalled();
  });
});
