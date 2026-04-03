"use client";

import { Button, Container, Stack, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack alignItems="center" justifyContent="center" sx={{ minHeight: "60vh" }}>
        <ErrorOutlineIcon sx={{ fontSize: 96, color: "error.light", mb: 2 }} />
        <Typography variant="h5" color="text.secondary" gutterBottom>
          Something went wrong
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: "center", maxWidth: 400 }}>
          {error.message || "An unexpected error occurred. Please try again."}
        </Typography>
        <Button
          variant="contained"
          onClick={reset}
          sx={{
            bgcolor: "grey.500",
            color: "#fff",
            textTransform: "none",
            "&:hover": { bgcolor: "grey.600" },
          }}
        >
          Try again
        </Button>
      </Stack>
    </Container>
  );
}
