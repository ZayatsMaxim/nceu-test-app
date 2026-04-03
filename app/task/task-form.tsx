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
  InputLabel,
  LinearProgress,
  Radio,
  RadioGroup,
  FormControlLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import AppBreadcrumbs from "@/app/components/ui/app-breadcrumbs";
import { useAppAlert } from "@/app/components/alert/alert-provider";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import {
  useCreateTaskMutation,
  useGetTaskByIdQuery,
  useUpdateTaskMutation,
} from "@/app/store/api";
import { useTagAutocomplete } from "@/app/shared/hooks/use-tag-autocomplete";
import {
  PRIORITY_RADIO_OPTIONS,
  STATUS_OPTIONS,
  TASK_PRIORITY_VALUES,
  TASK_STATUS_VALUES,
  statusLabelMap,
} from "@/app/shared/constants";

type TaskFormPageProps = {
  mode: "create" | "edit";
};

const baseFields = {
  title: z.string().min(5, "Title is required (min 5 characters)"),
  description: z.string().max(500, "Description must be at most 500 characters").optional(),
  status: z.enum(TASK_STATUS_VALUES),
  priority: z.enum(TASK_PRIORITY_VALUES),
  deadline: z.string().min(1, "Deadline is required"),
  tags: z.array(z.string().min(1, "Tag cannot be empty")).min(1, "At least 1 tag is required"),
};

const createFormSchema = z.object({
  ...baseFields,
  deadline: baseFields.deadline.refine((value) => {
    const todayIsoDate = new Date().toISOString().slice(0, 10);
    return value >= todayIsoDate;
  }, "Deadline cannot be in the past"),
});

const editFormSchema = z.object(baseFields);

type TaskFormValues = z.infer<typeof createFormSchema>;

export default function TaskFormPage({ mode }: TaskFormPageProps) {
  const router = useRouter();
  const params = useParams();
  const paramId = typeof params.id === "string" ? params.id : params.id?.[0];
  const isEdit = mode === "edit";
  const taskId = isEdit ? paramId : undefined;
  const { showAlert } = useAppAlert();

  const {
    data: task,
    isLoading: isTaskLoading,
    isFetching: isTaskFetching,
    isError: isTaskError,
  } = useGetTaskByIdQuery(taskId ?? "", { skip: !taskId });

  const [createTask, { isLoading: isCreateLoading }] = useCreateTaskMutation();
  const [updateTask, { isLoading: isUpdateLoading }] = useUpdateTaskMutation();
  const tags = useTagAutocomplete();

  const todayIsoDate = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const {
    control,
    handleSubmit,
    reset,
    register,
    formState: { isSubmitting, errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(isEdit ? editFormSchema : createFormSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "todo",
      priority: "medium",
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

  const isLoading = (isEdit && (isTaskLoading || isTaskFetching)) || tags.isTagsLoading;
  const hasError = (isEdit && isTaskError) || tags.isTagsError;
  const isMutating = isSubmitting || isCreateLoading || isUpdateLoading;

  const onSubmit = async (values: TaskFormValues) => {
    const nowIso = new Date().toISOString();

    const payloadBase = {
      title: values.title.trim(),
      description: values.description?.trim() ? values.description.trim() : undefined,
      status: values.status,
      priority: values.priority,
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

      router.push(`/task/${saved.id}`);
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
          ...(isEdit && paramId ? [{ label: `Task ${paramId}`, to: `/task/${paramId}` }] : []),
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
          <Button variant="contained" onClick={() => router.push("/")}>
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
                          inputProps={isEdit ? undefined : { min: todayIsoDate }}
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
                            {STATUS_OPTIONS.map((s) => (
                              <MenuItem key={s} value={s}>
                                {statusLabelMap[s]}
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
                            onChange={(e) => field.onChange(e.target.value)}
                          >
                            {PRIORITY_RADIO_OPTIONS.map((p) => (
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
                          options={tags.allOptions}
                          loading={tags.isTagsLoading || tags.isCreatingTag}
                          getOptionLabel={(option) => (typeof option === "string" ? option : option.name)}
                          inputValue={tags.inputValue}
                          value={tags.resolveSelectedTags(field.value ?? [])}
                          disabled={tags.isCreatingTag}
                          onInputChange={(_event, v) => tags.setInputValue(v)}
                          onChange={(_event, newValue) => tags.handleChange(newValue, field.onChange)}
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
                              onKeyDown={(e) => tags.handleKeyDown(e, field.value ?? [], field.onChange)}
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
                <Button
                  startIcon={<CloseIcon />}
                  onClick={() =>
                    router.push(isEdit ? `/task/${taskId}` : "/")
                  }
                  disabled={isMutating}
                  sx={{
                    color: "grey.800",
                    textTransform: "none",
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  color="primary"
                  disabled={isMutating}
                  onClick={handleSubmit(onSubmit)}
                  sx={{ textTransform: "none" }}
                >
                  {isEdit ? "Save changes" : "Create task"}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </>
      )}
    </Container>
  );
}
