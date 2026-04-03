import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { useTagNameMap } from "@/app/shared/hooks/use-tag-name-map";
import type { Tag } from "@/app/entities/types";

describe("useTagNameMap", () => {
  it("returns empty object for empty array", () => {
    const { result } = renderHook(() => useTagNameMap([]));
    expect(result.current).toEqual({});
  });

  it("maps tag ids to names", () => {
    const tags: Tag[] = [
      { id: "1", name: "Frontend" },
      { id: "2", name: "Backend" },
    ];
    const { result } = renderHook(() => useTagNameMap(tags));
    expect(result.current).toEqual({
      "1": "Frontend",
      "2": "Backend",
    });
  });

  it("returns stable reference for same input", () => {
    const tags: Tag[] = [{ id: "1", name: "Test" }];
    const { result, rerender } = renderHook(() => useTagNameMap(tags));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});
