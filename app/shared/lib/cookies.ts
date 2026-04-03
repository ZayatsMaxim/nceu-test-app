import {
  FILTERS_COOKIE_KEY,
  PAGE_COOKIE_KEY,
  PRIORITY_OPTIONS,
  SORT_COOKIE_KEY,
  SORT_OPTIONS,
  STATUS_OPTIONS,
} from "@/app/shared/constants";
import type { TaskPriority, TaskStatus } from "@/app/entities/types";

export const getCookieValue = (name: string): string | null => {
  if (typeof document === "undefined") {
    return null;
  }

  const cookies = document.cookie ? document.cookie.split("; ") : [];
  const target = cookies.find((cookie) => cookie.startsWith(`${name}=`));
  return target ? decodeURIComponent(target.split("=").slice(1).join("=")) : null;
};

export const setCookieValue = (name: string, value: string) => {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax`;
};

export const getInitialSortValue = () => {
  const fromCookie = getCookieValue(SORT_COOKIE_KEY);
  if (!fromCookie) {
    return "deadline_asc";
  }

  return SORT_OPTIONS.includes(fromCookie as (typeof SORT_OPTIONS)[number]) ? fromCookie : "deadline_asc";
};

export const getInitialPageValue = (): number => {
  const fromCookie = getCookieValue(PAGE_COOKIE_KEY);
  if (!fromCookie) {
    return 1;
  }

  const parsed = Number(fromCookie);
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;
};

export const getInitialFilterValues = () => {
  const fallback = {
    statuses: [...STATUS_OPTIONS],
    priorities: [...PRIORITY_OPTIONS],
    tags: [] as string[],
    search: "",
  };

  const fromCookie = getCookieValue(FILTERS_COOKIE_KEY);
  if (!fromCookie) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(fromCookie) as {
      statuses?: TaskStatus[];
      priorities?: TaskPriority[];
      tags?: string[];
      search?: string;
    };

    return {
      statuses:
        parsed.statuses?.filter((status): status is TaskStatus => STATUS_OPTIONS.includes(status)) ??
        fallback.statuses,
      priorities:
        parsed.priorities?.filter((priority): priority is TaskPriority =>
          PRIORITY_OPTIONS.includes(priority)
        ) ?? fallback.priorities,
      tags: parsed.tags?.filter((tag): tag is string => typeof tag === "string") ?? fallback.tags,
      search: typeof parsed.search === "string" ? parsed.search : fallback.search,
    };
  } catch {
    return fallback;
  }
};
