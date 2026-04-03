import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useMutationWithAlert } from "@/app/shared/hooks/use-mutation-with-alert";

const showAlert = vi.fn();

vi.mock("@/app/components/alert/alert-provider", () => ({
  useAppAlert: () => ({ showAlert }),
}));

describe("useMutationWithAlert", () => {
  beforeEach(() => {
    showAlert.mockClear();
  });

  it("shows success alert, calls onSuccess with result, returns true", async () => {
    const { result } = renderHook(() => useMutationWithAlert());
    const onSuccess = vi.fn();

    let returned: boolean | undefined;
    await act(async () => {
      returned = await result.current({
        execute: async () => "payload",
        successMessage: "Saved",
        errorMessage: "Failed",
        onSuccess,
      });
    });

    expect(returned).toBe(true);
    expect(showAlert).toHaveBeenCalledOnce();
    expect(showAlert).toHaveBeenCalledWith({ type: "success", message: "Saved" });
    expect(onSuccess).toHaveBeenCalledWith("payload");
  });

  it("shows error alert and returns false when execute rejects", async () => {
    const { result } = renderHook(() => useMutationWithAlert());

    let returned: boolean | undefined;
    await act(async () => {
      returned = await result.current({
        execute: async () => {
          throw new Error("network");
        },
        successMessage: "Saved",
        errorMessage: "Failed",
      });
    });

    expect(returned).toBe(false);
    expect(showAlert).toHaveBeenCalledOnce();
    expect(showAlert).toHaveBeenCalledWith({ type: "error", message: "Failed" });
  });
});
