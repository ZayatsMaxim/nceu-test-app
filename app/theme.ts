import { alpha, createTheme } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Theme {
    customColors: {
      taskCard: {
        overdue: string;
        dueToday: string;
        done: string;
      };
    };
  }

  interface ThemeOptions {
    customColors?: {
      taskCard?: {
        overdue?: string;
        dueToday?: string;
        done?: string;
      };
    };
  }
}

export const appTheme = createTheme({
  customColors: {
    taskCard: {
      overdue: alpha("#f44336", 0.22),
      dueToday: alpha("#ff9800", 0.22),
      done: alpha("#4caf50", 0.2),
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
