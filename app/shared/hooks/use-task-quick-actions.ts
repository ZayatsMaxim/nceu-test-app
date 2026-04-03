"use client";

import type { Task, TaskPriority, TaskStatus } from "@/app/entities/types";
import { useUpdateTaskStatusMutation, useUpdateTaskPriorityMutation } from "@/app/store/api";
import { useMutationWithAlert } from "@/app/shared/hooks/use-mutation-with-alert";
import { statusLabelMap, priorityLabelMap, TASK_MUTATION_MESSAGES } from "@/app/shared/constants";

type TaskQuickActionsInput = Pick<Task, "id" | "status" | "priority"> | null | undefined;

export function useTaskQuickActions(task: TaskQuickActionsInput) {
  const [updateTaskStatus, { isLoading: isStatusUpdating }] = useUpdateTaskStatusMutation();
  const [updateTaskPriority, { isLoading: isPriorityUpdating }] = useUpdateTaskPriorityMutation();
  const runWithAlert = useMutationWithAlert();

  const handleStatusChange = async (nextStatus: TaskStatus) => {
    if (!task || nextStatus === task.status) {
      return;
    }

    await runWithAlert({
      execute: () => updateTaskStatus({ id: task.id, status: nextStatus }).unwrap(),
      successMessage: `Status updated to "${statusLabelMap[nextStatus]}".`,
      errorMessage: TASK_MUTATION_MESSAGES.statusUpdateError,
    });
  };

  const handlePriorityChange = async (nextPriority: TaskPriority) => {
    if (!task || nextPriority === task.priority) {
      return;
    }

    await runWithAlert({
      execute: () => updateTaskPriority({ id: task.id, priority: nextPriority }).unwrap(),
      successMessage: `Priority updated to "${priorityLabelMap[nextPriority]}".`,
      errorMessage: TASK_MUTATION_MESSAGES.priorityUpdateError,
    });
  };

  return { handleStatusChange, handlePriorityChange, isStatusUpdating, isPriorityUpdating };
}
