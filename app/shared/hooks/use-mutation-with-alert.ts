"use client";

import { useCallback } from "react";
import { useAppAlert } from "@/app/components/alert/alert-provider";

type RunWithAlertOptions<T> = {
  execute: () => Promise<T>;
  successMessage: string;
  errorMessage: string;
  onSuccess?: (result: T) => void;
};

/**
 * Wraps RTK mutation `.unwrap()` with success/error alerts.
 * Returns whether the mutation succeeded.
 */
export function useMutationWithAlert() {
  const { showAlert } = useAppAlert();

  return useCallback(
    async <T,>(options: RunWithAlertOptions<T>): Promise<boolean> => {
      const { execute, successMessage, errorMessage, onSuccess } = options;
      try {
        const result = await execute();
        showAlert({ type: "success", message: successMessage });
        onSuccess?.(result);
        return true;
      } catch {
        showAlert({ type: "error", message: errorMessage });
        return false;
      }
    },
    [showAlert]
  );
}
