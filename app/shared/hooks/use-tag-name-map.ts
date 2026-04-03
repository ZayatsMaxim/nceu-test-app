"use client";

import { useMemo } from "react";
import type { Tag } from "@/app/entities/types";

export function useTagNameMap(tags: Tag[]): Record<string, string> {
  return useMemo(
    () => Object.fromEntries(tags.map((t) => [t.id, t.name])),
    [tags],
  );
}
