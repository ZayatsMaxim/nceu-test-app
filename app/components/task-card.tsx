"use client";

import { Card, CardContent, Chip, FormControl, MenuItem, Select, Stack, Tooltip, Typography } from "@mui/material";
import type { SelectChangeEvent } from "@mui/material";
import AccessAlarmIcon from "@mui/icons-material/AccessAlarm";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { useState } from "react";
import type { Task } from "@/app/entities/types";
import { useUpdateTaskStatusMutation } from "@/app/store/api";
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

const priorityLabelMap: Record<Task["priority"], string> = {
  1: "High",
  2: "Medium",
  3: "Low",
};

const priorityColorMap: Record<Task["priority"], "success" | "warning" | "error"> = {
  1: "error",
  2: "warning",
  3: "success",
};

export default function TaskCard({ task, tagNameById = {}, onClick, onTagClick }: TaskCardProps) {
  const [status, setStatus] = useState<Task["status"]>(task.status);
  const [updateTaskStatus, { isLoading: isStatusUpdating }] = useUpdateTaskStatusMutation();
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

  const handleStatusChange = async (event: SelectChangeEvent<Task["status"]>) => {
    const nextStatus = event.target.value as Task["status"];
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
            <FormControl
              size="small"
              variant="outlined"
              sx={{ minWidth: 150 }}
              onClick={(event) => event.stopPropagation()}
              onMouseDown={(event) => event.stopPropagation()}
            >
              <Select
                size="small"
                value={status}
                onChange={handleStatusChange}
                disabled={isStatusUpdating}
                onClick={(event) => event.stopPropagation()}
                onMouseDown={(event) => event.stopPropagation()}
                sx={{
                  height: 24,
                  fontSize: "0.8125rem",
                  "& .MuiSelect-select": {
                    py: 0,
                    minHeight: "24px !important",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "0.8125rem",
                  },
                }}
              >
                <MenuItem value="todo">{statusLabelMap.todo}</MenuItem>
                <MenuItem value="inProgress">{statusLabelMap.inProgress}</MenuItem>
                <MenuItem value="done">{statusLabelMap.done}</MenuItem>
              </Select>
            </FormControl>
            </Typography>
          </Stack>
          <Typography variant="body2" component="div">
            <strong>Priority:</strong>{" "}
            <Chip
              label={priorityLabelMap[task.priority]}
              size="small"
              color={priorityColorMap[task.priority]}
            />
          </Typography>
          <Typography variant="body2">
            <strong>Deadline:</strong> {overdueDateLabel}
          </Typography>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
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
