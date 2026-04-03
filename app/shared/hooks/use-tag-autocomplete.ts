"use client";

import { useMemo, useRef, useState } from "react";
import { useCreateTagMutation, useGetTagsQuery } from "@/app/store/api";
import { useAppAlert } from "@/app/components/alert/alert-provider";
import type { Tag } from "@/app/entities/types";

export function useTagAutocomplete() {
  const {
    data: serverTags = [],
    isLoading: isTagsLoading,
    isError: isTagsError,
  } = useGetTagsQuery();

  const [createTag, { isLoading: isCreatingTag }] = useCreateTagMutation();
  const [localCreatedTags, setLocalCreatedTags] = useState<Tag[]>([]);
  const [inputValue, setInputValue] = useState("");
  const enterHandledRef = useRef(false);
  const { showAlert } = useAppAlert();

  const allOptions = useMemo(() => {
    const map = new Map<string, Tag>();
    for (const t of serverTags) map.set(t.id, t);
    for (const t of localCreatedTags) map.set(t.id, t);
    return Array.from(map.values());
  }, [serverTags, localCreatedTags]);

  const tagsById = useMemo(
    () => new Map(allOptions.map((t) => [t.id, t])),
    [allOptions],
  );

  const tagsByName = useMemo(
    () => new Map(allOptions.map((t) => [t.name.toLowerCase(), t.id])),
    [allOptions],
  );

  function resolveSelectedTags(tagIds: string[]): Tag[] {
    return tagIds
      .map((id) => tagsById.get(id))
      .filter((t): t is Tag => Boolean(t));
  }

  function handleChange(
    newValue: (string | Tag)[],
    fieldOnChange: (ids: string[]) => void,
  ) {
    if (enterHandledRef.current) {
      enterHandledRef.current = false;
      return;
    }

    const ids = newValue
      .filter((item): item is Tag => typeof item !== "string")
      .map((t) => t.id);

    fieldOnChange(ids);
  }

  async function handleKeyDown(
    e: React.KeyboardEvent,
    currentIds: string[],
    fieldOnChange: (ids: string[]) => void,
  ) {
    if (e.key !== "Enter") return;

    e.preventDefault();
    e.stopPropagation();

    const name = inputValue.trim();
    if (!name || isCreatingTag) return;

    enterHandledRef.current = true;
    window.setTimeout(() => {
      enterHandledRef.current = false;
    }, 500);

    try {
      const existingId = tagsByName.get(name.toLowerCase());
      const safeIds = Array.isArray(currentIds) ? currentIds : [];

      if (existingId) {
        fieldOnChange(Array.from(new Set([...safeIds, existingId])));
        setInputValue("");
        return;
      }

      const created = await createTag({ name }).unwrap();
      setLocalCreatedTags((prev) => [...prev, created]);
      fieldOnChange(Array.from(new Set([...safeIds, created.id])));
      setInputValue("");
    } catch {
      showAlert({ type: "error", message: "Failed to create tag. Please try again." });
    }
  }

  return {
    allOptions,
    inputValue,
    setInputValue,
    isTagsLoading,
    isTagsError,
    isCreatingTag,
    resolveSelectedTags,
    handleChange,
    handleKeyDown,
  };
}
