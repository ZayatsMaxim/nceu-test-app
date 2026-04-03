import { describe, it, expect, beforeEach } from "vitest";
import {
  getCookieValue,
  setCookieValue,
  getInitialSortValue,
  getInitialPageValue,
  getInitialFilterValues,
} from "@/app/shared/lib/cookies";

beforeEach(() => {
  document.cookie.split(";").forEach((c) => {
    const name = c.split("=")[0].trim();
    if (name) document.cookie = `${name}=; max-age=0; path=/`;
  });
});

describe("getCookieValue / setCookieValue", () => {
  it("returns null when cookie does not exist", () => {
    expect(getCookieValue("unknown")).toBeNull();
  });

  it("sets and gets a cookie value", () => {
    setCookieValue("test_key", "hello");
    expect(getCookieValue("test_key")).toBe("hello");
  });

  it("handles encoded characters", () => {
    setCookieValue("enc", "a=b&c=d");
    expect(getCookieValue("enc")).toBe("a=b&c=d");
  });
});

describe("getInitialSortValue", () => {
  it("returns default when no cookie", () => {
    expect(getInitialSortValue()).toBe("deadline_asc");
  });

  it("returns cookie value when valid", () => {
    setCookieValue("tasks_sort", "createdAt_desc");
    expect(getInitialSortValue()).toBe("createdAt_desc");
  });

  it("returns default for invalid cookie value", () => {
    setCookieValue("tasks_sort", "invalid_value");
    expect(getInitialSortValue()).toBe("deadline_asc");
  });
});

describe("getInitialPageValue", () => {
  it("returns 1 when no cookie", () => {
    expect(getInitialPageValue()).toBe(1);
  });

  it("returns parsed number from cookie", () => {
    setCookieValue("tasks_page", "3");
    expect(getInitialPageValue()).toBe(3);
  });

  it("returns 1 for non-numeric cookie", () => {
    setCookieValue("tasks_page", "abc");
    expect(getInitialPageValue()).toBe(1);
  });

  it("returns 1 for zero or negative", () => {
    setCookieValue("tasks_page", "0");
    expect(getInitialPageValue()).toBe(1);
  });

  it("floors decimal values", () => {
    setCookieValue("tasks_page", "2.7");
    expect(getInitialPageValue()).toBe(2);
  });
});

describe("getInitialFilterValues", () => {
  it("returns defaults when no cookie", () => {
    const result = getInitialFilterValues();
    expect(result.statuses).toEqual(["todo", "inProgress", "done"]);
    expect(result.priorities).toEqual(["high", "medium", "low"]);
    expect(result.tags).toEqual([]);
    expect(result.search).toBe("");
  });

  it("parses valid JSON cookie", () => {
    const saved = {
      statuses: ["todo"],
      priorities: ["high", "low"],
      tags: ["tag1"],
      search: "hello",
    };
    setCookieValue("tasks_filters", JSON.stringify(saved));
    const result = getInitialFilterValues();
    expect(result.statuses).toEqual(["todo"]);
    expect(result.priorities).toEqual(["high", "low"]);
    expect(result.tags).toEqual(["tag1"]);
    expect(result.search).toBe("hello");
  });

  it("filters out invalid statuses", () => {
    const saved = { statuses: ["todo", "bogus"] };
    setCookieValue("tasks_filters", JSON.stringify(saved));
    const result = getInitialFilterValues();
    expect(result.statuses).toEqual(["todo"]);
  });

  it("returns defaults for malformed JSON", () => {
    setCookieValue("tasks_filters", "not-json");
    const result = getInitialFilterValues();
    expect(result.statuses).toEqual(["todo", "inProgress", "done"]);
  });
});
