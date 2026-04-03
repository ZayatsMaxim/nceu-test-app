"use client";

import { useEffect, useMemo, useState } from "react";
import type { TaskPriority, TaskStatus } from "@/app/entities/types";
import {
  FILTERS_COOKIE_KEY,
  PAGE_COOKIE_KEY,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  TASK_LIST_PAGE_SIZE,
} from "@/app/shared/constants";
import {
  getInitialFilterValues,
  getInitialPageValue,
  setCookieValue,
} from "@/app/shared/lib/cookies";
import { useDebouncedValue } from "@/app/shared/hooks/use-debounced-value";

const SEARCH_DEBOUNCE_MS = 400;

export function useTaskFilters() {
  const initialFilters = useMemo(() => getInitialFilterValues(), []);
  const [page, setPage] = useState(getInitialPageValue);
  const [selectedStatuses, setSelectedStatuses] = useState<TaskStatus[]>(initialFilters.statuses);
  const [selectedPriorities, setSelectedPriorities] = useState<TaskPriority[]>(initialFilters.priorities);
  const [selectedTags, setSelectedTags] = useState<string[]>(initialFilters.tags);
  const [searchValue, setSearchValue] = useState(initialFilters.search);
  const debouncedSearch = useDebouncedValue(searchValue, SEARCH_DEBOUNCE_MS);
  const pageSize = TASK_LIST_PAGE_SIZE;

  useEffect(() => {
    setCookieValue(PAGE_COOKIE_KEY, String(page));
  }, [page]);

  useEffect(() => {
    setCookieValue(
      FILTERS_COOKIE_KEY,
      JSON.stringify({
        statuses: selectedStatuses,
        priorities: selectedPriorities,
        tags: selectedTags,
        search: searchValue,
      }),
    );
  }, [searchValue, selectedPriorities, selectedStatuses, selectedTags]);

  const resetPage = () => setPage(1);

  const toggleStatus = (status: TaskStatus) => {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status],
    );
    resetPage();
  };

  const togglePriority = (priority: TaskPriority) => {
    setSelectedPriorities((prev) =>
      prev.includes(priority) ? prev.filter((p) => p !== priority) : [...prev, priority],
    );
    resetPage();
  };

  const resetFilters = () => {
    setSelectedStatuses([...STATUS_OPTIONS]);
    setSelectedPriorities([...PRIORITY_OPTIONS]);
    setSelectedTags([]);
    resetPage();
  };

  const addTagFilter = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
    resetPage();
  };

  return {
    page,
    setPage,
    pageSize,
    selectedStatuses,
    selectedPriorities,
    selectedTags,
    setSelectedTags,
    searchValue,
    setSearchValue,
    debouncedSearch,
    toggleStatus,
    togglePriority,
    resetFilters,
    addTagFilter,
  };
}
