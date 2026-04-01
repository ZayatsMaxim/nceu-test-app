"use client";

import { Card, CardContent, Chip, Stack, Tooltip, Typography } from "@mui/material";
import AccessAlarmIcon from "@mui/icons-material/AccessAlarm";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { useState } from "react";
import type { Task } from "@/app/entities/types";
import StatusChipSelect, { type StatusChipSelectOption } from "@/app/components/status-chip-select";
import { useUpdateTaskPriorityMutation, useUpdateTaskStatusMutation } from "@/app/store/api";
import { useAppAlert } from "@/app/components/alert-provider";

type TaskCardProps = {
  task: Task;
  tagNameById?: Record<string, string>;
  onClick?: () => void;
  onTagClick?: (tag: string) => void;
};

const statusLabelMap: Record<Task["status"], string> = {
  todo: "To do",
  inProgress: "In progress",
  done: "Done",
};
const statusOptions: Array<StatusChipSelectOption & { value: Task["status"] }> = [
  { value: "todo", label: "To do" },
  { value: "inProgress", label: "In progress", color: "primary.main" },
  { value: "done", label: "Done", color: "success.main" },
];

const priorityOptions: Array<StatusChipSelectOption & { value: string }> = [
  { value: "1", label: "High", color: "error.main" },
  { value: "2", label: "Medium", color: "warning.main" },
  { value: "3", label: "Low", color: "success.main" },
];

export default function TaskCard({ task, tagNameById = {}, onClick, onTagClick }: TaskCardProps) {
  const [status, setStatus] = useState<Task["status"]>(task.status);
  const [priority, setPriority] = useState<Task["priority"]>(task.priority);
  const [updateTaskStatus, { isLoading: isStatusUpdating }] = useUpdateTaskStatusMutation();
  const [updateTaskPriority, { isLoading: isPriorityUpdating }] = useUpdateTaskPriorityMutation();
  const { showAlert } = useAppAlert();
  
  const deadlineDate = new Date(task.deadline);
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const deadlineStart = new Date(deadlineDate.getFullYear(), deadlineDate.getMonth(), deadlineDate.getDate());
  const isOverdue = deadlineStart < todayStart && status !== "done";
  const isDueToday = deadlineStart.getTime() === todayStart.getTime() && status !== "done";
  const isDone = status === "done";
  const overdueDays = isOverdue
    ? Math.ceil((now.getTime() - deadlineDate.getTime()) / (1000 * 60 * 60 * 24))
    : 0;
  const overdueDateLabel = deadlineDate.toLocaleDateString("en-GB");
  const overdueTooltip = `Task is overdue by ${overdueDays} day(s) since ${overdueDateLabel}`;
  const dueTodayTooltip = `Deadline for this task is today: ${overdueDateLabel}`;

  const handleStatusChange = async (nextStatus: Task["status"]) => {
    const prevStatus = status;

    if (nextStatus === prevStatus) {
      return;
    }

    setStatus(nextStatus);

    try {
      await updateTaskStatus({ id: task.id, status: nextStatus }).unwrap();
      showAlert({
        type: "success",
        message: `Status updated to "${statusLabelMap[nextStatus]}".`,
      });
    } catch {
      setStatus(prevStatus);
      showAlert({
        type: "error",
        message: "Failed to update status. Please try again.",
      });
    }
  };

  const handlePriorityChange = async (nextPriorityValue: string) => {
    const nextPriority = Number(nextPriorityValue) as Task["priority"];
    const prevPriority = priority;

    if (nextPriority === prevPriority) {
      return;
    }

    setPriority(nextPriority);

    try {
      await updateTaskPriority({ id: task.id, priority: nextPriority }).unwrap();
      showAlert({
        type: "success",
        message: `Priority updated to "${priorityOptions.find((option) => option.value === nextPriorityValue)?.label ?? nextPriorityValue}".`,
      });
    } catch {
      setPriority(prevPriority);
      showAlert({
        type: "error",
        message: "Failed to update priority. Please try again.",
      });
    }
  };

  return (
    <Card
      elevation={0}
      onClick={onClick}
      sx={{
        height: "100%",
        cursor: onClick ? "pointer" : "default",
        border: (theme) => `1px solid ${theme.palette.divider}`,
        bgcolor: (theme) =>
          isDone
            ? theme.customColors.taskCard.done
            : isOverdue
            ? theme.customColors.taskCard.overdue
            : isDueToday
              ? theme.customColors.taskCard.dueToday
              : theme.palette.background.paper,
        transition: "box-shadow 0.2s ease, transform 0.2s ease",
        position: "relative",
        "&:hover": onClick
          ? {
              boxShadow: 3,
              transform: "translateY(-1px)",
              "& .task-card-hint": {
                opacity: 1,
              },
            }
          : undefined,
      }}
    >
      <CardContent>
        <Stack spacing={1.5}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
            <Typography variant="h6">{task.title}</Typography>
            {isOverdue && (
              <Tooltip title={overdueTooltip} arrow>
                <WarningAmberRoundedIcon
                  sx={{
                    color: "error.main",
                    fontSize: 30,
                    cursor: "help",
                  }}
                />
              </Tooltip>
            )}
            {isDueToday && (
              <Tooltip title={dueTodayTooltip} arrow>
                <AccessAlarmIcon
                  sx={{
                    color: "warning.main",
                    fontSize: 30,
                    cursor: "help",
                  }}
                />
              </Tooltip>
            )}
          </Stack>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: "-webkit-box",
              lineHeight: 1.5,
              minHeight: "4.5em",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              whiteSpace: "pre-line",
            }}
          >
            {task.description || "No description"}
          </Typography>

          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="body2" component="div">
            <strong>Status:</strong>{" "}
            <Stack
              component="span"
              onClick={(event) => event.stopPropagation()}
              onMouseDown={(event) => event.stopPropagation()}
              sx={{ display: "inline-flex", verticalAlign: "middle" }}
            >
              <StatusChipSelect
                value={status}
                options={statusOptions}
                disabled={isStatusUpdating}
                onChange={handleStatusChange}
              />
            </Stack>
            </Typography>
          </Stack>
          <Typography variant="body2" component="div">
            <strong>Priority:</strong>{" "}
            <Stack
              component="span"
              onClick={(event) => event.stopPropagation()}
              onMouseDown={(event) => event.stopPropagation()}
              sx={{ display: "inline-flex", verticalAlign: "middle" }}
            >
              <StatusChipSelect
                value={String(priority)}
                options={priorityOptions}
                disabled={isPriorityUpdating}
                onChange={handlePriorityChange}
              />
            </Stack>
          </Typography>
          <Typography variant="body2">
            <strong>Deadline:</strong> {overdueDateLabel}
          </Typography>

          <Stack
            direction="row"
            spacing={1}
            flexWrap="wrap"
            useFlexGap
            sx={{ alignContent: "flex-start", minHeight: 24 }}
          >
            {task.tags.map((tag) => (
              <Tooltip key={`${task.id}-${tag}`} title="Click to add tag to filter list" arrow>
                <Chip
                  label={tagNameById[tag] ?? tag}
                  size="small"
                  color="default"
                  onClick={(event) => {
                    event.stopPropagation();
                    onTagClick?.(tagNameById[tag] ?? tag);
                  }}
                  onMouseDown={(event) => event.stopPropagation()}
                />
              </Tooltip>
            ))}
          </Stack>
          {onClick && (
            <Typography
              className="task-card-hint"
              variant="caption"
              color="text.secondary"
              sx={{
                position: "absolute",
                right: 12,
                bottom: 8,
                opacity: 0,
                transition: "opacity 0.2s ease",
                pointerEvents: "none",
              }}
            >
              Click to see more...
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
