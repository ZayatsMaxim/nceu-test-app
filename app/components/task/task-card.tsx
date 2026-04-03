"use client";

import { Card, CardContent, Chip, Stack, Tooltip, Typography } from "@mui/material";
import AccessAlarmIcon from "@mui/icons-material/AccessAlarm";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import type { Task } from "@/app/entities/types";
import StatusChipSelect from "@/app/components/ui/status-chip-select";
import { useTaskQuickActions } from "@/app/shared/hooks/use-task-quick-actions";
import {
  PRIORITY_CHIP_SELECT_OPTIONS,
  STATUS_CHIP_SELECT_OPTIONS,
} from "@/app/shared/constants";
import {
  checkTaskDeadline,
  dueTodayCardTooltip,
  formatDeadlineDate,
  overdueCardTooltip,
  wholeDaysSinceDeadlineInstant,
} from "@/app/shared/lib/task-deadline";

type TaskCardProps = {
  task: Task;
  tagNameById?: Record<string, string>;
  onClick?: () => void;
  onTagClick?: (tag: string) => void;
};

export default function TaskCard({ task, tagNameById = {}, onClick, onTagClick }: TaskCardProps) {
  const { handleStatusChange, handlePriorityChange, isStatusUpdating, isPriorityUpdating } =
    useTaskQuickActions(task);

  const {
    deadlineDate,
    now,
    isOverdue,
    isDueToday,
    isDone,
  } = checkTaskDeadline({ deadlineIso: task.deadline, status: task.status });
  const overdueDateLabel = formatDeadlineDate(deadlineDate);
  const overdueDays = isOverdue ? wholeDaysSinceDeadlineInstant(deadlineDate, now) : 0;
  const overdueTooltip = overdueCardTooltip(overdueDays, overdueDateLabel);
  const dueTodayTooltip = dueTodayCardTooltip(overdueDateLabel);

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
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{ width: "100%", minWidth: 0 }}
          >
            <Tooltip title={task.title} arrow enterDelay={400}>
              <Typography
                variant="h6"
                component="div"
                sx={{
                  flex: 1,
                  minWidth: 0,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {task.title}
              </Typography>
            </Tooltip>
            {(isOverdue || isDueToday) && (
              <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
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
                value={task.status}
                options={STATUS_CHIP_SELECT_OPTIONS}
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
                value={task.priority}
                options={PRIORITY_CHIP_SELECT_OPTIONS}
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
