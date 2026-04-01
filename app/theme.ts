import { alpha, createTheme } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Theme {
    customColors: {
      taskCard: {
        overdue: string;
        dueToday: string;
      };
    };
  }

  interface ThemeOptions {
    customColors?: {
      taskCard?: {
        overdue?: string;
        dueToday?: string;
      };
    };
  }
}

export const appTheme = createTheme({
  customColors: {
    taskCard: {
      overdue: alpha("#f44336", 0.22),
      dueToday: alpha("#ff9800", 0.22),
    },
  },
  palette: {
    mode: "light",
    background: {
      default: "#ffffff",
      paper: "#ffffff",
    },
  },
});
