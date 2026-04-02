"use client";

import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  FormControl,
  FormHelperText,
  IconButton,
  InputLabel,
  LinearProgress,
  Radio,
  RadioGroup,
  FormControlLabel,
  MenuItem,
  Select,
  Tooltip,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import AppBreadcrumbs from "@/app/components/app-breadcrumbs";
import { useAppAlert } from "@/app/components/alert-provider";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import {
  useCreateTaskMutation,
  useCreateTagMutation,
  useGetTaskByIdQuery,
  useGetTagsQuery,
  useUpdateTaskMutation,
} from "@/app/store/api";
import type { Tag, TaskPriority, TaskStatus } from "@/app/entities/types";

type TaskFormPageProps = {
  mode: "create" | "edit";
};

const statusOptions: TaskStatus[] = ["todo", "inProgress", "done"];
const priorityRadioOptions: Array<{ value: TaskPriority; label: string }> = [
  { value: 1, label: "High" },
  { value: 2, label: "Medium" },
  { value: 3, label: "Low" },
];

const formSchema = z.object({
  title: z.string().min(5, "Title is required (min 5 characters)"),
  description: z.string().max(500, "Description must be at most 500 characters").optional(),
  status: z.enum(["todo", "inProgress", "done"]),
  priority: z.number().int(),
  deadline: z
    .string()
    .min(1, "Deadline is required")
    .refine((value) => {
      // Deadline is sent as "YYYY-MM-DD" string. Lexicographic compare works for this format.
      const todayIsoDate = new Date().toISOString().slice(0, 10);
      return value >= todayIsoDate;
    }, "Deadline cannot be in the past"),
  tags: z.array(z.string().min(1, "Tag cannot be empty")).min(1, "At least 1 tag is required"),
});

type TaskFormValues = z.infer<typeof formSchema>;

export default function TaskFormPage({ mode }: TaskFormPageProps) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = mode === "edit";
  const taskId = isEdit ? id : undefined;
  const { showAlert } = useAppAlert();

  const {
    data: task,
    isLoading: isTaskLoading,
    isFetching: isTaskFetching,
    isError: isTaskError,
  } = useGetTaskByIdQuery(taskId ?? "", { skip: !taskId });

  const {
    data: tagsOptions = [],
    isLoading: isTagsLoading,
    isError: isTagsError,
  } = useGetTagsQuery();

  const [createTask, { isLoading: isCreateLoading }] = useCreateTaskMutation();
  const [updateTask, { isLoading: isUpdateLoading }] = useUpdateTaskMutation();
  const [createTag, { isLoading: isCreatingTag }] = useCreateTagMutation();
  const [localCreatedTags, setLocalCreatedTags] = useState<Tag[]>([]);
  const [tagInputValue, setTagInputValue] = useState("");
  const enterHandledRef = useRef(false);

  const todayIsoDate = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const {
    control,
    handleSubmit,
    reset,
    register,
    formState: { isSubmitting, errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "todo",
      priority: 2,
      deadline: todayIsoDate,
      tags: [],
    },
  });

  useEffect(() => {
    if (!isEdit || !task) {
      return;
    }

    reset({
      title: task.title ?? "",
      description: task.description ?? "",
      status: task.status,
      priority: task.priority,
      deadline: task.deadline,
      tags: task.tags ?? [],
    });
  }, [isEdit, task, reset]);

  const isLoading = (isEdit && (isTaskLoading || isTaskFetching)) || isTagsLoading;
  const hasError = (isEdit && isTaskError) || isTagsError;
  const isMutating = isSubmitting || isCreateLoading || isUpdateLoading;

  const allTagsOptions = useMemo(() => {
    const map = new Map<string, Tag>();
    for (const t of tagsOptions) map.set(t.id, t);
    for (const t of localCreatedTags) map.set(t.id, t);
    return Array.from(map.values());
  }, [tagsOptions, localCreatedTags]);

  const tagsById = useMemo(() => new Map(allTagsOptions.map((t) => [t.id, t])), [allTagsOptions]);

  const tagsByName = useMemo(() => {
    return new Map(allTagsOptions.map((t) => [t.name.toLowerCase(), t.id]));
  }, [allTagsOptions]);

  const onSubmit = async (values: TaskFormValues) => {
    const nowIso = new Date().toISOString();

    const payloadBase = {
      title: values.title.trim(),
      description: values.description?.trim() ? values.description.trim() : undefined,
      status: values.status,
      priority: values.priority as TaskPriority,
      deadline: values.deadline,
      tags: values.tags,
      updatedAt: nowIso,
    };

    try {
      const saved = isEdit
        ? await updateTask({ id: taskId ?? "", ...payloadBase }).unwrap()
        : await createTask({ ...payloadBase, createdAt: nowIso }).unwrap();

      showAlert({
        type: "success",
        message: isEdit ? "Task updated successfully." : "Task created successfully.",
      });

      navigate(`/task/${saved.id}`);
    } catch {
      showAlert({
        type: "error",
        message: "Failed to save task. Please try again.",
      });
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <AppBreadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Tasks", to: "/" },
          ...(isEdit ? [{ label: `Task ${id}`, to: `/task/${id}` }] : []),
          { label: isEdit ? "Edit task" : "Create task" },
        ]}
      />

      {isLoading && (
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

      <Typography variant="h4" sx={{ mb: 2 }}>
        {isEdit ? "Edit Task" : "Create Task"}
      </Typography>

      {hasError ? (
        <Box sx={{ mt: 2 }}>
          <Typography color="error" sx={{ mb: 2 }}>
            Failed to load form data.
          </Typography>
          <Button variant="contained" onClick={() => navigate("/")}>
            Back to tasks
          </Button>
        </Box>
      ) : (
        <>
          <Card>
            <CardContent>
              <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                <Box sx={{ flex: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    Details
                  </Typography>
                  <Stack spacing={2}>
                    <TextField
                      label="Title"
                      fullWidth
                      size="small"
                      {...register("title")}
                      error={Boolean(errors.title)}
                      helperText={errors.title?.message}
                    />
                    <TextField
                      label="Description"
                      fullWidth
                      size="small"
                      multiline
                      minRows={4}
                      {...register("description")}
                      error={Boolean(errors.description)}
                      helperText={errors.description?.message}
                    />
                    <Controller
                      control={control}
                      name="deadline"
                      render={({ field, fieldState }) => (
                        <TextField
                          label="Deadline"
                          type="date"
                          size="small"
                          InputLabelProps={{ shrink: true }}
                          fullWidth
                          value={field.value}
                          onChange={field.onChange}
                          inputProps={{ min: todayIsoDate }}
                          error={Boolean(fieldState.error)}
                          helperText={fieldState.error?.message}
                        />
                      )}
                    />
                  </Stack>
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    Settings
                  </Typography>
                  <Stack spacing={2}>
                    <Controller
                      control={control}
                      name="status"
                      render={({ field, fieldState }) => (
                        <FormControl size="small" fullWidth error={Boolean(fieldState.error)}>
                          <InputLabel id="status-label">Status</InputLabel>
                          <Select
                            labelId="status-label"
                            label="Status"
                            value={field.value}
                            onChange={field.onChange}
                          >
                            {statusOptions.map((s) => (
                              <MenuItem key={s} value={s}>
                                {s === "todo" ? "To do" : s === "inProgress" ? "In progress" : "Done"}
                              </MenuItem>
                            ))}
                          </Select>
                          <FormHelperText>{fieldState.error?.message}</FormHelperText>
                        </FormControl>
                      )}
                    />

                    <Controller
                      control={control}
                      name="priority"
                      render={({ field, fieldState }) => (
                        <FormControl error={Boolean(fieldState.error)} component="fieldset">
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            Priority
                          </Typography>
                          <RadioGroup
                            row
                            value={field.value}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          >
                            {priorityRadioOptions.map((p) => (
                              <FormControlLabel
                                key={p.value}
                                value={p.value}
                                control={<Radio size="small" />}
                                label={p.label}
                              />
                            ))}
                          </RadioGroup>
                          <FormHelperText>{fieldState.error?.message}</FormHelperText>
                        </FormControl>
                      )}
                    />

                    <Controller
                      control={control}
                      name="tags"
                      render={({ field, fieldState }) => (
                        <Autocomplete
                          multiple
                          freeSolo
                          filterSelectedOptions
                          options={allTagsOptions}
                          loading={isTagsLoading || isCreatingTag}
                          getOptionLabel={(option) => (typeof option === "string" ? option : option.name)}
                          inputValue={tagInputValue}
                          value={(field.value ?? [])
                            .map((tagId) => tagsById.get(tagId))
                            .filter((t): t is Tag => Boolean(t))}
                          disabled={isCreatingTag}
                          onInputChange={(_event, newInputValue) =>
                            setTagInputValue(newInputValue)
                          }
                          onChange={(_event, newValue) => {
                            // If Enter-created tag is being processed, skip this change.
                            if (enterHandledRef.current) {
                              enterHandledRef.current = false;
                              return;
                            }

                            const ids = (newValue ?? [])
                              .filter((item): item is Tag => typeof item !== "string")
                              .map((t) => t.id);

                            field.onChange(ids);
                          }}
                          renderTags={(value, getTagProps) =>
                            value.map((option, index) => (
                              <Chip
                                {...getTagProps({ index })}
                                key={option.id}
                                label={option.name}
                                size="small"
                              />
                            ))
                          }
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Tags"
                              size="small"
                              placeholder="Select or create tags"
                              error={Boolean(fieldState.error)}
                              helperText={fieldState.error?.message}
                              onKeyDown={async (e) => {
                                if (e.key !== "Enter") {
                                  return;
                                }

                                e.preventDefault();
                                e.stopPropagation();

                                const name = tagInputValue.trim();
                                if (!name || isCreatingTag) {
                                  return;
                                }

                                enterHandledRef.current = true;
                                window.setTimeout(() => {
                                  enterHandledRef.current = false;
                                }, 500);

                                try {
                                  const existingId = tagsByName.get(name.toLowerCase());
                                  const currentIds = Array.isArray(field.value)
                                    ? field.value
                                    : [];

                                  if (existingId) {
                                    field.onChange(
                                      Array.from(new Set([...currentIds, existingId]))
                                    );
                                    setTagInputValue("");
                                    return;
                                  }

                                  const created = await createTag({ name }).unwrap();
                                  setLocalCreatedTags((prev) => [...prev, created]);
                                  field.onChange(
                                    Array.from(new Set([...currentIds, created.id]))
                                  );
                                  setTagInputValue("");
                                } catch {
                                  showAlert({
                                    type: "error",
                                    message: "Failed to create tag. Please try again.",
                                  });
                                } finally {
                                  // enterHandledRef.current is reset by the timeout above.
                                }
                              }}
                            />
                          )}
                        />
                      )}
                    />
                  </Stack>
                </Box>
              </Stack>
              <Divider sx={{ my: 3 }} />
              <Stack direction="row" spacing={1} justifyContent="flex-end">
                <Tooltip title="Cancel" arrow>
                  <span>
                    <IconButton
                      aria-label="Cancel"
                      onClick={() => navigate(isEdit ? `/task/${taskId}` : "/")}
                      disabled={isMutating}
                    >
                      <CloseIcon />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title={isEdit ? "Save changes" : "Create task"} arrow>
                  <span>
                    <IconButton
                      aria-label={isEdit ? "Save changes" : "Create task"}
                      color="primary"
                      disabled={isMutating}
                      onClick={handleSubmit(onSubmit)}
                    >
                      <SaveIcon />
                    </IconButton>
                  </span>
                </Tooltip>
                </Stack>
            </CardContent>
          </Card>
        </>
      )}
    </Container>
  );
}
