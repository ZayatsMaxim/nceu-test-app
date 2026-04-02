"use client";

import {
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Fade,
  IconButton,
  LinearProgress,
  Stack,
  Skeleton,
  Tooltip,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AccessAlarmIcon from "@mui/icons-material/AccessAlarm";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AppBreadcrumbs from "@/app/components/app-breadcrumbs";
import { useAppAlert } from "@/app/components/alert-provider";
import StatusChipSelect from "@/app/components/status-chip-select";
import {
  useGetTagsQuery,
  useGetTaskByIdQuery,
  useDeleteTaskMutation,
  useUpdateTaskPriorityMutation,
  useUpdateTaskStatusMutation,
} from "@/app/store/api";
import type { TaskPriority, TaskStatus } from "@/app/entities/types";
import {
  PRIORITY_CHIP_SELECT_OPTIONS,
  STATUS_CHIP_SELECT_OPTIONS,
  statusLabelMap,
} from "@/app/shared/tasks-list/constants";

export default function TaskDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : params.id?.[0];
  const router = useRouter();
  const { showAlert } = useAppAlert();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [updateTaskStatus, { isLoading: isStatusUpdating }] = useUpdateTaskStatusMutation();
  const [updateTaskPriority, { isLoading: isPriorityUpdating }] = useUpdateTaskPriorityMutation();
  const [deleteTask, { isLoading: isDeletingTask }] = useDeleteTaskMutation();
  const {
    data: task,
    isLoading: isTaskLoading,
    isFetching: isTaskFetching,
    isError: isTaskError,
  } = useGetTaskByIdQuery(id ?? "", { skip: !id });
  const {
    data: tags = [],
    isLoading: isTagsLoading,
    isFetching: isTagsFetching,
    isError: isTagsError,
  } = useGetTagsQuery();
  const isInitialSkeletonLoading = isTaskLoading || isTagsLoading;
  const isRefetchingWithData =
    (isTaskFetching && !isTaskLoading) || (isTagsFetching && !isTagsLoading);
  const hasError = isTaskError || isTagsError;

  const tagNameById = useMemo(
    () =>
      tags.reduce<Record<string, string>>((acc, tag) => {
        acc[tag.id] = tag.name;
        return acc;
      }, {}),
    [tags]
  );

  const deadlineDate = task ? new Date(task.deadline) : null;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const deadlineStart = deadlineDate
    ? new Date(deadlineDate.getFullYear(), deadlineDate.getMonth(), deadlineDate.getDate())
    : null;
  const effectiveStatus = task?.status;
  const isOverdue = Boolean(deadlineStart && deadlineStart < todayStart && effectiveStatus !== "done");
  const isDueToday = Boolean(
    deadlineStart && deadlineStart.getTime() === todayStart.getTime() && effectiveStatus !== "done"
  );
  const overdueDateLabel = deadlineDate ? deadlineDate.toLocaleDateString("en-GB") : "-";
  const deadlineDeltaLabel = deadlineStart && effectiveStatus !== "done"
    ? (() => {
        const diffDays = Math.ceil((deadlineStart.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays > 0) {
          return `${diffDays} day(s) left`;
        }
        if (diffDays < 0) {
          return `${Math.abs(diffDays)} day(s) overdue`;
        }
        return "due today";
      })()
    : null;

  const handleStatusChange = async (nextStatus: TaskStatus) => {
    if (!task) {
      return;
    }

    const prevStatus = task.status;

    if (nextStatus === prevStatus) {
      return;
    }

    try {
      await updateTaskStatus({ id: task.id, status: nextStatus }).unwrap();
      showAlert({
        type: "success",
        message: `Status updated to "${statusLabelMap[nextStatus]}".`,
      });
    } catch {
      showAlert({
        type: "error",
        message: "Failed to update status. Please try again.",
      });
    }
  };

  const handlePriorityChange = async (nextPriorityValue: string) => {
    if (!task) {
      return;
    }

    const nextPriority = Number(nextPriorityValue) as TaskPriority;
    const prevPriority = task.priority;

    if (nextPriority === prevPriority) {
      return;
    }

    try {
      await updateTaskPriority({ id: task.id, priority: nextPriority }).unwrap();
      showAlert({
        type: "success",
        message: `Priority updated to "${PRIORITY_CHIP_SELECT_OPTIONS.find((option) => option.value === nextPriorityValue)?.label ?? nextPriorityValue}".`,
      });
    } catch {
      showAlert({
        type: "error",
        message: "Failed to update priority. Please try again.",
      });
    }
  };

  const handleDeleteTask = async () => {
    if (!task) {
      return;
    }

    try {
      await deleteTask({ id: task.id }).unwrap();
      showAlert({
        type: "success",
        message: "Task deleted successfully.",
      });
      setIsDeleteDialogOpen(false);
      router.push("/");
    } catch {
      showAlert({
        type: "error",
        message: "Failed to delete task. Please try again.",
      });
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <AppBreadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Tasks", to: "/" },
          { label: `Task ${id}` },
        ]}
      />

      {isRefetchingWithData && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: (theme) => theme.zIndex.tooltip + 1,
            pointerEvents: "none",
          }}
        >
          <LinearProgress />
        </Box>
      )}

      {hasError ? (
        <Box sx={{ mt: 2 }}>
          <Typography color="error" sx={{ mb: 2 }}>
            Failed to load task details.
          </Typography>
          <Tooltip title="Back to tasks" arrow>
            <IconButton
              aria-label="Back to tasks"
              onClick={() => router.push("/")}
              sx={{ color: "grey.800" }}
            >
              <ArrowBackIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ) : !task && !isTaskLoading && !isTaskFetching ? (
        <Box sx={{ mt: 2 }}>
          <Typography sx={{ mb: 2 }}>Task not found.</Typography>
          <Tooltip title="Back to tasks" arrow>
            <IconButton
              aria-label="Back to tasks"
              onClick={() => router.push("/")}
              sx={{ color: "grey.800" }}
            >
              <ArrowBackIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ) : (
        <Box sx={{ mt: 2, position: "relative", minHeight: "60vh" }}>
          <Fade in={isInitialSkeletonLoading} timeout={250} unmountOnExit>
            <Box
              sx={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                zIndex: 2,
                pointerEvents: "none",
                width: "100%",
                minHeight: "100%",
                pt: 2,
                boxSizing: "border-box",
              }}
            >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              alignItems={{ xs: "flex-start", sm: "center" }}
              justifyContent="space-between"
              spacing={2}
              sx={{ mb: 2 }}
            >
              <Stack spacing={1}>
                <Skeleton variant="text" width="45%" height={44} />
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Skeleton
                    variant="rectangular"
                    width={120}
                    height={24}
                    sx={{ borderRadius: 12 }}
                  />
                  <Skeleton
                    variant="rectangular"
                    width={170}
                    height={24}
                    sx={{ borderRadius: 12 }}
                  />
                </Stack>
              </Stack>

              <Stack direction="row" spacing={1}>
                <Skeleton variant="circular" width={40} height={40} />
                <Skeleton variant="circular" width={40} height={40} />
                <Skeleton variant="circular" width={40} height={40} />
              </Stack>
            </Stack>

            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <Card sx={{ flex: 2 }}>
                <CardContent>
                  <Skeleton variant="text" width="35%" height={18} />
                  <Skeleton variant="text" width="100%" height={24} sx={{ mt: 1 }} />
                  <Skeleton variant="text" width="95%" height={24} sx={{ mt: 0.5 }} />
                  <Skeleton variant="text" width="72%" height={24} sx={{ mt: 0.5 }} />
                  <Divider sx={{ my: 2 }} />
                  <Skeleton variant="text" width="60%" height={18} />
                  <Skeleton variant="text" width="55%" height={18} sx={{ mt: 1 }} />
                </CardContent>
              </Card>

              <Card sx={{ flex: 1 }}>
                <CardContent>
                  <Stack spacing={1.5}>
                    <Skeleton variant="text" width="85%" height={22} />
                    <Skeleton variant="text" width="80%" height={22} />
                    <Skeleton variant="text" width="75%" height={22} />
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Box>
          </Fade>

          {/* Content only after initial data (task + tags); Fade animates first paint */}
          {task && !isInitialSkeletonLoading && (
            <Fade key={task.id} in timeout={280}>
              <Box
                sx={{
                  position: "relative",
                  zIndex: 1,
                }}
              >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ xs: "flex-start", sm: "center" }}
                justifyContent="space-between"
                spacing={2}
                sx={{ mt: 2, mb: 2 }}
              >
                <Stack spacing={1}>
                  <Typography variant="h4">{task.title}</Typography>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    {isOverdue && <Chip label="Overdue" color="error" size="small" />}
                    {isDueToday && <Chip label="Deadline is today" color="warning" size="small" />}
                  </Stack>
                </Stack>
                <Stack direction="row" spacing={1}>
                  <Tooltip title="Back to list" arrow>
                    <IconButton
                      aria-label="Back to list"
                      onClick={() => router.push("/")}
                      sx={{ color: "grey.800" }}
                    >
                      <ArrowBackIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit task" arrow>
                    <IconButton
                      aria-label="Edit task"
                      color="primary"
                      onClick={() => task && router.push(`/task/${task.id}/edit`)}
                    >
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete task" arrow>
                    <IconButton
                      aria-label="Delete task"
                      color="error"
                      onClick={() => setIsDeleteDialogOpen(true)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>

              <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                <Card sx={{ flex: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle2" color="text.secondary">
                      Description
                    </Typography>
                    <Typography sx={{ mt: 1, whiteSpace: "pre-line" }}>
                      {task.description || "No description"}
                    </Typography>

                    <Divider sx={{ my: 2 }} />

                    <Typography variant="body2" color="text.secondary">
                      Created: {new Date(task.createdAt).toLocaleString("en-GB")}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Updated: {new Date(task.updatedAt).toLocaleString("en-GB")}
                    </Typography>
                  </CardContent>
                </Card>

                <Card sx={{ flex: 1 }}>
                  <CardContent>
                    <Stack spacing={1.5}>
                      <Typography variant="body2" component="div">
                        <strong>Status:</strong>{" "}
                        <StatusChipSelect
                          value={task.status}
                          options={STATUS_CHIP_SELECT_OPTIONS}
                          disabled={isStatusUpdating}
                          onChange={handleStatusChange}
                        />
                      </Typography>
                      <Typography variant="body2" component="div">
                        <strong>Priority:</strong>{" "}
                        <StatusChipSelect
                          value={String(task.priority)}
                          options={PRIORITY_CHIP_SELECT_OPTIONS}
                          disabled={isPriorityUpdating}
                          onChange={handlePriorityChange}
                        />
                      </Typography>
                      <Typography variant="body2" component="div">
                        <strong>Deadline:</strong>{" "}
                        <Stack
                          component="span"
                          direction="row"
                          spacing={0.75}
                          alignItems="center"
                          sx={{ display: "inline-flex" }}
                        >
                          <span>
                            {overdueDateLabel}
                            {deadlineDeltaLabel ? ` (${deadlineDeltaLabel})` : ""}
                          </span>
                          {isOverdue && (
                            <WarningAmberRoundedIcon sx={{ color: "error.main", fontSize: 20 }} />
                          )}
                          {isDueToday && (
                            <AccessAlarmIcon sx={{ color: "warning.main", fontSize: 20 }} />
                          )}
                        </Stack>
                      </Typography>
                      <Typography variant="body2" component="div">
                        <strong>Tags:</strong>
                      </Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        {task.tags.map((tagId) => (
                          <Chip
                            key={`${task.id}-${tagId}`}
                            label={tagNameById[tagId] ?? tagId}
                            size="small"
                          />
                        ))}
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              </Stack>
              </Box>
            </Fade>
          )}
        </Box>
      )}
      <Dialog
        open={isDeleteDialogOpen}
        onClose={() => !isDeletingTask && setIsDeleteDialogOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete task</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Are you sure you want to delete this task? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <IconButton
            aria-label="Cancel delete task"
            onClick={() => setIsDeleteDialogOpen(false)}
            disabled={isDeletingTask}
          >
            <ArrowBackIcon />
          </IconButton>
          <IconButton
            aria-label="Confirm delete task"
            color="error"
            onClick={handleDeleteTask}
            disabled={isDeletingTask}
          >
            <DeleteIcon />
          </IconButton>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
