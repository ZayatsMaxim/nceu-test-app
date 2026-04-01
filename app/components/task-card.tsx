"use client";

import { Card, CardContent, Chip, FormControl, MenuItem, Select, Stack, Tooltip, Typography } from "@mui/material";
import type { SelectChangeEvent } from "@mui/material";
import AccessAlarmIcon from "@mui/icons-material/AccessAlarm";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { useState } from "react";
import type { Task } from "@/app/entities/types";

type TaskCardProps = {
  task: Task;
  tagNameById?: Record<string, string>;
};

const statusLabelMap: Record<Task["status"], string> = {
  todo: "To do",
  inProgress: "In progress",
  done: "Done",
};

const priorityLabelMap: Record<Task["priority"], string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const priorityColorMap: Record<Task["priority"], "success" | "warning" | "error"> = {
  low: "success",
  medium: "warning",
  high: "error",
};

export default function TaskCard({ task, tagNameById = {} }: TaskCardProps) {
  const [status, setStatus] = useState<Task["status"]>(task.status);
  
  const deadlineDate = new Date(task.deadline);
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const deadlineStart = new Date(deadlineDate.getFullYear(), deadlineDate.getMonth(), deadlineDate.getDate());
  const isOverdue = deadlineStart < todayStart && status !== "done";
  const isDueToday = deadlineStart.getTime() === todayStart.getTime() && status !== "done";
  const overdueDays = isOverdue
    ? Math.ceil((now.getTime() - deadlineDate.getTime()) / (1000 * 60 * 60 * 24))
    : 0;
  const overdueDateLabel = deadlineDate.toLocaleDateString("en-GB");
  const overdueTooltip = `Task is overdue by ${overdueDays} day(s) since ${overdueDateLabel}`;
  const dueTodayTooltip = `Deadline for this task is today: ${overdueDateLabel}`;

  const handleStatusChange = (event: SelectChangeEvent<Task["status"]>) => {
    setStatus(event.target.value as Task["status"]);
  };

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        border: (theme) => `1px solid ${theme.palette.divider}`,
        bgcolor: (theme) =>
          isOverdue
            ? theme.customColors.taskCard.overdue
            : isDueToday
              ? theme.customColors.taskCard.dueToday
              : theme.palette.background.paper,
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
          <Typography variant="body2" color="text.secondary">
            {task.description || "No description"}
          </Typography>

          <Typography variant="body2" component="div">
            <strong>Status:</strong>{" "}
            <FormControl size="small" variant="outlined" sx={{ minWidth: 150 }}>
              <Select
                size="small"
                value={status}
                onChange={handleStatusChange}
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
              <Chip
                key={`${task.id}-${tag}`}
                label={tagNameById[tag] ?? tag}
                size="small"
                color="default"
              />
            ))}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
