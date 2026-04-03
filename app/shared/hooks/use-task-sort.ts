"use client";

import { useEffect, useState } from "react";
import { SORT_COOKIE_KEY } from "@/app/shared/constants";
import { getInitialSortValue, setCookieValue } from "@/app/shared/lib/cookies";

export function useTaskSort() {
  const [sortValue, setSortValue] = useState<string>(getInitialSortValue);

  useEffect(() => {
    setCookieValue(SORT_COOKIE_KEY, sortValue);
  }, [sortValue]);

  const [sortBy, sortOrder] = sortValue.split("_") as [
    "createdAt" | "deadline",
    "asc" | "desc",
  ];

  return { sortValue, setSortValue, sortBy, sortOrder };
}
