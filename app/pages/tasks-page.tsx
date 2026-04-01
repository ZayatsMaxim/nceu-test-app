"use client";

import { Box, Container, Typography } from "@mui/material";
import { useMemo } from "react";
import TaskCard from "@/app/components/task-card";
import { useGetTagsQuery, useGetTasksQuery } from "@/app/store/api";

export default function TasksPage() {
  const { data: tasks = [], isLoading, isError } = useGetTasksQuery();
  const { data: tags = [], isLoading: isTagsLoading, isError: isTagsError } = useGetTagsQuery();
  const tagNameById = useMemo(
    () =>
      tags.reduce<Record<string, string>>((acc, tag) => {
        acc[tag.id] = tag.name;
        return acc;
      }, {}),
    [tags]
  );
  const isLoadingAny = isLoading || isTagsLoading;
  const hasError = isError || isTagsError;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Tasks Table
      </Typography>

      {isLoadingAny && <Typography>Loading tasks...</Typography>}
      {hasError && <Typography color="error">Failed to load tasks.</Typography>}
      {!isLoadingAny && !hasError && tasks.length === 0 && <Typography>No tasks found.</Typography>}

      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(3, minmax(0, 1fr))",
          },
        }}
      >
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} tagNameById={tagNameById} />
        ))}
      </Box>
    </Container>
  );
}
