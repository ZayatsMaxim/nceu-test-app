"use client";

import {
  Box,
  Button,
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
  Tooltip,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AccessAlarmIcon from "@mui/icons-material/AccessAlarm";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import CloudOffIcon from "@mui/icons-material/CloudOff";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AppBreadcrumbs from "@/app/components/ui/app-breadcrumbs";
import { useErrorAlert } from "@/app/shared/hooks/use-error-alert";
import TaskDetailSkeleton from "@/app/components/task/task-detail-skeleton";
import { useMutationWithAlert } from "@/app/shared/hooks/use-mutation-with-alert";
import { useTaskQuickActions } from "@/app/shared/hooks/use-task-quick-actions";
import StatusChipSelect from "@/app/components/ui/status-chip-select";
import {
  useGetTagsQuery,
  useGetTaskByIdQuery,
  useDeleteTaskMutation,
} from "@/app/store/api";
import {
  PRIORITY_CHIP_SELECT_OPTIONS,
  STATUS_CHIP_SELECT_OPTIONS,
} from "@/app/shared/constants";
import {
  checkTaskDeadline,
  formatDeadlineDate,
  getDeadlineDeltaLabel,
} from "@/app/shared/lib/task-deadline";
import { TASK_MUTATION_MESSAGES } from "@/app/shared/constants";
import { useTagNameMap } from "@/app/shared/hooks/use-tag-name-map";

export default function TaskDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : params.id?.[0];
  const router = useRouter();
  const runWithAlert = useMutationWithAlert();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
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

  useErrorAlert(hasError, "Failed to load task details. Please try again.");

  const tagNameById = useTagNameMap(tags);

  const { handleStatusChange, handlePriorityChange, isStatusUpdating, isPriorityUpdating } =
    useTaskQuickActions(task);

  const deadlineUi = task ? checkTaskDeadline({ deadlineIso: task.deadline, status: task.status }) : null;
  const isOverdue = deadlineUi?.isOverdue ?? false;
  const isDueToday = deadlineUi?.isDueToday ?? false;
  const overdueDateLabel = deadlineUi ? formatDeadlineDate(deadlineUi.deadlineDate) : "-";
  const deadlineDeltaLabel = deadlineUi
    ? getDeadlineDeltaLabel(deadlineUi.deadlineStart, deadlineUi.todayStart, deadlineUi.status)
    : null;

  const handleDeleteTask = async () => {
    if (!task) {
      return;
    }

    await runWithAlert({
      execute: () => deleteTask({ id: task.id }).unwrap(),
      successMessage: "Task deleted successfully.",
      errorMessage: TASK_MUTATION_MESSAGES.deleteError,
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        router.push("/");
      },
    });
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
        <Stack alignItems="center" justifyContent="center" sx={{ minHeight: "60vh" }}>
          <CloudOffIcon sx={{ fontSize: 96, color: "grey.400", mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            Failed to load task details
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Please check your connection and try again.
          </Typography>
          <Button
            variant="contained"
            endIcon={<ArrowBackIcon />}
            onClick={() => router.push("/")}
            sx={{
              bgcolor: "grey.500",
              color: "#fff",
              textTransform: "none",
              "&:hover": { bgcolor: "grey.600" },
            }}
          >
            Back to tasks
          </Button>
        </Stack>
      ) : !task && !isTaskLoading && !isTaskFetching ? (
        <Box sx={{ mt: 2 }}>
          <Typography sx={{ mb: 2 }}>Task not found.</Typography>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => router.push("/")}
            sx={{ color: "grey.800", textTransform: "none" }}
          >
            Back to tasks
          </Button>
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
                boxSizing: "border-box",
              }}
            >
              <TaskDetailSkeleton />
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
                alignItems="flex-start"
                justifyContent="space-between"
                spacing={2}
                sx={{ mt: 2, mb: 2 }}
              >
                <Stack spacing={1}>
                  <Typography variant="h4">{task.title}</Typography>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ minHeight: 24 }}>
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
                          value={task.priority}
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
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => setIsDeleteDialogOpen(false)}
            disabled={isDeletingTask}
            sx={{ color: "grey.800", textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={<DeleteIcon />}
            color="error"
            onClick={handleDeleteTask}
            disabled={isDeletingTask}
            sx={{ textTransform: "none" }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
