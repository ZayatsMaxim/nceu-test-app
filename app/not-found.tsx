"use client";

import { Button, Container, Stack, Typography } from "@mui/material";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack alignItems="center" justifyContent="center" sx={{ minHeight: "60vh" }}>
        <SearchOffIcon sx={{ fontSize: 96, color: "grey.400", mb: 1 }} />
        <Typography variant="h1" sx={{ fontSize: 72, fontWeight: 700, color: "grey.300", mb: 1 }}>
          404
        </Typography>
        <Typography variant="h5" color="text.secondary" gutterBottom>
          Page not found
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: "center", maxWidth: 400 }}>
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </Typography>
        <Button
          component={Link}
          href="/"
          variant="contained"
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
    </Container>
  );
}
