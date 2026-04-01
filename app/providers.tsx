"use client";

import { CssBaseline, ThemeProvider } from "@mui/material";
import { Provider } from "react-redux";
import { appTheme } from "@/app/theme";
import { store } from "@/app/store/store";

type ProvidersProps = {
  children: React.ReactNode;
};

export default function Providers({ children }: ProvidersProps) {
  return (
    <Provider store={store}>
      <ThemeProvider theme={appTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </Provider>
  );
}
