"use client";

import { Box, Button, Container, Typography } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import AppBreadcrumbs from "@/app/components/app-breadcrumbs";

type TaskFormPageProps = {
  mode: "create" | "edit";
};

export default function TaskFormPage({ mode }: TaskFormPageProps) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = mode === "edit";

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <AppBreadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Tasks", to: "/" },
          ...(isEdit ? [{ label: `Task ${id}`, to: `/task/${id}` }] : []),
          { label: isEdit ? "Edit task" : "Create task" },
        ]}
      />

      <Typography variant="h4" sx={{ mb: 2 }}>
        {isEdit ? "Edit Task" : "Create Task"}
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {isEdit
          ? `Form placeholder for editing task ${id}.`
          : "Form placeholder for creating a new task."}
      </Typography>

      <Box>
        <Button variant="outlined" onClick={() => navigate(isEdit && id ? `/task/${id}` : "/")}>
          Back
        </Button>
      </Box>
    </Container>
  );
}
