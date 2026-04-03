"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import AppAlert, { type AppAlertType } from "@/app/components/alert/app-alert";

type AlertState = {
  open: boolean;
  type: AppAlertType;
  message: string;
};

type AlertContextValue = {
  showAlert: (params: { type: AppAlertType; message: string }) => void;
  hideAlert: () => void;
};

const AlertContext = createContext<AlertContextValue | null>(null);

type AlertProviderProps = {
  children: React.ReactNode;
};

export function AlertProvider({ children }: AlertProviderProps) {
  const [alertState, setAlertState] = useState<AlertState>({
    open: false,
    type: "info",
    message: "",
  });

  const showAlert = useCallback((params: { type: AppAlertType; message: string }) => {
    setAlertState({
      open: true,
      type: params.type,
      message: params.message,
    });
  }, []);

  const hideAlert = useCallback(() => {
    setAlertState((prev) => ({ ...prev, open: false }));
  }, []);

  const value = useMemo<AlertContextValue>(
    () => ({
      showAlert,
      hideAlert,
    }),
    [showAlert, hideAlert]
  );

  return (
    <AlertContext.Provider value={value}>
      {children}
      <AppAlert
        message={alertState.message}
        type={alertState.type}
        open={alertState.open}
        onClose={hideAlert}
      />
    </AlertContext.Provider>
  );
}

export function useAppAlert() {
  const context = useContext(AlertContext);

  if (!context) {
    throw new Error("useAppAlert must be used within AlertProvider");
  }

  return context;
}
