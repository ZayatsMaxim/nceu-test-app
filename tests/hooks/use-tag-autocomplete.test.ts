import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useTagAutocomplete } from "@/app/shared/hooks/use-tag-autocomplete";
import type { Tag } from "@/app/entities/types";

const showAlert = vi.fn();

vi.mock("@/app/components/alert/alert-provider", () => ({
  useAppAlert: () => ({ showAlert }),
}));

vi.mock("@/app/store/api", () => ({
  useGetTagsQuery: vi.fn(),
  useCreateTagMutation: vi.fn(),
}));

import { useGetTagsQuery, useCreateTagMutation } from "@/app/store/api";

function keyEvent(key: string): React.KeyboardEvent {
  return {
    key,
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
  } as unknown as React.KeyboardEvent;
}

describe("useTagAutocomplete", () => {
  const serverTags: Tag[] = [
    { id: "t1", name: "React" },
    { id: "t2", name: "Vue" },
  ];

  let unwrapCreate: ReturnType<typeof vi.fn>;
  let createTag: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    showAlert.mockClear();
    unwrapCreate = vi.fn();
    createTag = vi.fn(() => ({ unwrap: unwrapCreate }));

    vi.mocked(useGetTagsQuery).mockReturnValue({
      data: serverTags,
      isLoading: false,
      isError: false,
    } as ReturnType<typeof useGetTagsQuery>);

    vi.mocked(useCreateTagMutation).mockReturnValue([
      createTag,
      { isLoading: false },
    ] as ReturnType<typeof useCreateTagMutation>);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("exposes server tags in allOptions and loading flags", () => {
    vi.mocked(useGetTagsQuery).mockReturnValue({
      data: serverTags,
      isLoading: true,
      isError: true,
    } as ReturnType<typeof useGetTagsQuery>);

    const { result } = renderHook(() => useTagAutocomplete());

    expect(result.current.allOptions).toEqual(serverTags);
    expect(result.current.isTagsLoading).toBe(true);
    expect(result.current.isTagsError).toBe(true);
  });

  it("resolveSelectedTags maps ids to tag objects", () => {
    const { result } = renderHook(() => useTagAutocomplete());

    expect(result.current.resolveSelectedTags(["t1", "missing"])).toEqual([
      { id: "t1", name: "React" },
    ]);
  });

  it("handleChange passes tag ids to field onChange", () => {
    const { result } = renderHook(() => useTagAutocomplete());
    const onField = vi.fn();

    act(() => {
      result.current.handleChange(
        [{ id: "t2", name: "Vue" }],
        onField,
      );
    });

    expect(onField).toHaveBeenCalledWith(["t2"]);
  });

  it("handleChange ignores string entries in newValue", () => {
    const { result } = renderHook(() => useTagAutocomplete());
    const onField = vi.fn();

    act(() => {
      result.current.handleChange(
        ["free" as unknown as Tag, { id: "t1", name: "React" }],
        onField,
      );
    });

    expect(onField).toHaveBeenCalledWith(["t1"]);
  });

  it("handleKeyDown does nothing for non-Enter keys", async () => {
    const { result } = renderHook(() => useTagAutocomplete());
    const onField = vi.fn();

    await act(async () => {
      await result.current.handleKeyDown(keyEvent("Escape"), [], onField);
    });

    expect(createTag).not.toHaveBeenCalled();
    expect(onField).not.toHaveBeenCalled();
  });

  it("handleKeyDown does nothing when input is empty", async () => {
    const { result } = renderHook(() => useTagAutocomplete());
    const onField = vi.fn();

    await act(async () => {
      await result.current.handleKeyDown(keyEvent("Enter"), [], onField);
    });

    expect(createTag).not.toHaveBeenCalled();
    expect(onField).not.toHaveBeenCalled();
  });

  it("handleKeyDown adds existing tag by name (case-insensitive) without createTag", async () => {
    const { result } = renderHook(() => useTagAutocomplete());
    const onField = vi.fn();

    act(() => result.current.setInputValue("  react  "));

    await act(async () => {
      await result.current.handleKeyDown(keyEvent("Enter"), [], onField);
    });

    expect(createTag).not.toHaveBeenCalled();
    expect(onField).toHaveBeenCalledWith(["t1"]);
    expect(result.current.inputValue).toBe("");
  });

  it("handleKeyDown creates new tag and merges local options", async () => {
    const created: Tag = { id: "new-id", name: "Svelte" };
    unwrapCreate.mockResolvedValue(created);

    const { result } = renderHook(() => useTagAutocomplete());
    const onField = vi.fn();

    act(() => result.current.setInputValue("Svelte"));

    await act(async () => {
      await result.current.handleKeyDown(keyEvent("Enter"), ["t1"], onField);
    });

    expect(createTag).toHaveBeenCalledWith({ name: "Svelte" });
    expect(onField).toHaveBeenCalledWith(["t1", "new-id"]);
    expect(result.current.inputValue).toBe("");
    expect(result.current.allOptions.some((t) => t.id === "new-id")).toBe(true);
  });

  it("handleKeyDown skips create when isCreatingTag", async () => {
    vi.mocked(useCreateTagMutation).mockReturnValue([
      createTag,
      { isLoading: true },
    ] as ReturnType<typeof useCreateTagMutation>);

    const { result } = renderHook(() => useTagAutocomplete());
    const onField = vi.fn();

    act(() => result.current.setInputValue("New"));

    await act(async () => {
      await result.current.handleKeyDown(keyEvent("Enter"), [], onField);
    });

    expect(createTag).not.toHaveBeenCalled();
    expect(onField).not.toHaveBeenCalled();
  });

  it("handleKeyDown shows alert when createTag fails", async () => {
    unwrapCreate.mockRejectedValue(new Error("network"));

    const { result } = renderHook(() => useTagAutocomplete());
    const onField = vi.fn();

    act(() => result.current.setInputValue("FailTag"));

    await act(async () => {
      await result.current.handleKeyDown(keyEvent("Enter"), [], onField);
    });

    expect(showAlert).toHaveBeenCalledWith({
      type: "error",
      message: "Failed to create tag. Please try again.",
    });
    expect(onField).not.toHaveBeenCalled();
  });

  it("handleChange no-ops once after Enter path (enterHandledRef)", async () => {
    const { result } = renderHook(() => useTagAutocomplete());
    const onField = vi.fn();

    act(() => result.current.setInputValue("react"));

    await act(async () => {
      await result.current.handleKeyDown(keyEvent("Enter"), [], onField);
    });

    expect(onField).toHaveBeenCalledTimes(1);

    const onField2 = vi.fn();
    act(() => {
      result.current.handleChange([{ id: "t1", name: "React" }], onField2);
    });

    expect(onField2).not.toHaveBeenCalled();
  });

  it("uses fake timers so enterHandledRef resets", async () => {
    vi.useFakeTimers();

    const { result } = renderHook(() => useTagAutocomplete());
    const onField = vi.fn();

    act(() => result.current.setInputValue("react"));

    await act(async () => {
      await result.current.handleKeyDown(keyEvent("Enter"), [], onField);
    });

    const onField2 = vi.fn();
    act(() => {
      result.current.handleChange([{ id: "t1", name: "React" }], onField2);
    });
    expect(onField2).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(500);
    });

    act(() => {
      result.current.handleChange([{ id: "t2", name: "Vue" }], onField2);
    });
    expect(onField2).toHaveBeenCalledWith(["t2"]);
  });
});
