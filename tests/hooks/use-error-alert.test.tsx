import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useErrorAlert } from "@/app/shared/hooks/use-error-alert";

const mockShowAlert = vi.fn();

vi.mock("@/app/components/alert/alert-provider", () => ({
  useAppAlert: () => ({ showAlert: mockShowAlert }),
}));

describe("useErrorAlert", () => {
  beforeEach(() => {
    mockShowAlert.mockClear();
  });

  it("calls showAlert when hasError becomes true", () => {
    renderHook(() => useErrorAlert(true, "Something failed"));
    expect(mockShowAlert).toHaveBeenCalledOnce();
    expect(mockShowAlert).toHaveBeenCalledWith({
      type: "error",
      message: "Something failed",
    });
  });

  it("does not call showAlert when hasError is false", () => {
    renderHook(() => useErrorAlert(false, "Something failed"));
    expect(mockShowAlert).not.toHaveBeenCalled();
  });

  it("does not call showAlert twice for the same error", () => {
    const { rerender } = renderHook(
      ({ hasError }) => useErrorAlert(hasError, "err"),
      { initialProps: { hasError: true } },
    );
    expect(mockShowAlert).toHaveBeenCalledOnce();

    rerender({ hasError: true });
    expect(mockShowAlert).toHaveBeenCalledOnce();
  });

  it("calls showAlert again after error clears and returns", () => {
    const { rerender } = renderHook(
      ({ hasError }) => useErrorAlert(hasError, "err"),
      { initialProps: { hasError: true } },
    );
    expect(mockShowAlert).toHaveBeenCalledTimes(1);

    rerender({ hasError: false });
    rerender({ hasError: true });
    expect(mockShowAlert).toHaveBeenCalledTimes(2);
  });
});
