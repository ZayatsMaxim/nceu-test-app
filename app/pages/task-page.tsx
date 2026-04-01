"use client";

import { Container, Typography } from "@mui/material";
import { useParams } from "react-router-dom";
import AppBreadcrumbs from "@/app/components/app-breadcrumbs";

export default function TaskPage() {
  const { id } = useParams();

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <AppBreadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Tasks", to: "/" },
          { label: `Task ${id}` },
        ]}
      />
      <Typography variant="h4" sx={{ mb: 2 }}>
        Task Page
      </Typography>
      <Typography color="text.secondary">Placeholder for task details. Task id: {id}</Typography>
    </Container>
  );
}
