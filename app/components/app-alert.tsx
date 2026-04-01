"use client";

import Alert from "@mui/material/Alert";
import type { AlertColor } from "@mui/material/Alert";
import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import CloseIcon from "@mui/icons-material/Close";

export type AppAlertType = AlertColor;

type AppAlertProps = {
  message: string;
  type: AppAlertType;
  open?: boolean;
  onClose?: () => void;
  autoHideDuration?: number;
};

export default function AppAlert({
  message,
  type,
  open = true,
  onClose,
  autoHideDuration = 3000,
}: AppAlertProps) {
  return (
    <Snackbar
      open={open}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      onClose={onClose}
      autoHideDuration={autoHideDuration}
    >
      <Alert
        severity={type}
        variant="filled"
        sx={{ width: "100%" }}
        action={
          onClose ? (
            <IconButton
              aria-label="close alert"
              color="inherit"
              size="small"
              onClick={onClose}
            >
              <CloseIcon fontSize="inherit" />
            </IconButton>
          ) : undefined
        }
      >
        {message}
      </Alert>
    </Snackbar>
  );
}
