"use client";

import { useEffect, useRef } from "react";
import { useAppAlert } from "@/app/components/alert/alert-provider";

export function useErrorAlert(hasError: boolean, message: string) {
  const { showAlert } = useAppAlert();
  const hadErrorRef = useRef(false);

  useEffect(() => {
    if (hasError && !hadErrorRef.current) {
      showAlert({ type: "error", message });
      hadErrorRef.current = true;
    }
    if (!hasError) {
      hadErrorRef.current = false;
    }
  }, [hasError, message, showAlert]);
}
