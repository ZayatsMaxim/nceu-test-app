"use client";

import {
  Autocomplete,
  Box,
  Button,
  Container,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  LinearProgress,
  Menu,
  MenuItem,
  Pagination,
  Select,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import SortIcon from "@mui/icons-material/Sort";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AppBreadcrumbs from "@/app/components/app-breadcrumbs";
import TaskCard from "@/app/components/task-card";
import { useAppAlert } from "@/app/components/alert-provider";
import { useGetTagsQuery, useGetTasksQuery } from "@/app/store/api";
import type { TaskPriority, TaskStatus } from "@/app/entities/types";
import {
  FILTERS_COOKIE_KEY,
  PRIORITY_OPTIONS,
  SORT_COOKIE_KEY,
  STATUS_OPTIONS,
  TASK_LIST_PAGE_SIZE,
  priorityLabelMap,
  statusLabelMap,
} from "@/app/shared/tasks-list/constants";
import { getInitialFilterValues, getInitialSortValue, setCookieValue } from "@/app/shared/tasks-list/cookies";

export default function TaskListPage() {
  const initialFilters = useMemo(() => getInitialFilterValues(), []);
  const { showAlert } = useAppAlert();
  const hadLoadErrorRef = useRef(false);
  const [page, setPage] = useState(1);
  const [sortValue, setSortValue] = useState<string>(getInitialSortValue);
  const [sortMenuAnchorEl, setSortMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [filterMenuAnchorEl, setFilterMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedStatuses, setSelectedStatuses] = useState<TaskStatus[]>(initialFilters.statuses);
  const [selectedPriorities, setSelectedPriorities] = useState<TaskPriority[]>(initialFilters.priorities);
  const [selectedTags, setSelectedTags] = useState<string[]>(initialFilters.tags);
  const [searchValue, setSearchValue] = useState(initialFilters.search);
  const [debouncedSearchValue, setDebouncedSearchValue] = useState(initialFilters.search);
  const pageSize = TASK_LIST_PAGE_SIZE;
  const router = useRouter();
  const [sortBy, sortOrder] = sortValue.split("_") as ["createdAt" | "deadline" | "priority", "asc" | "desc"];
  const {
    data: tags = [],
    isLoading: isTagsLoading,
    isFetching: isTagsFetching,
    isError: isTagsError,
  } = useGetTagsQuery();
  const selectedTagIds = useMemo(() => {
    if (selectedTags.length === 0) {
      return [];
    }

    const normalizedInput = selectedTags.map((tag) => tag.trim().toLowerCase());
    const ids = tags
      .filter(
        (tag) =>
          normalizedInput.includes(tag.id.toLowerCase()) ||
          normalizedInput.includes(tag.name.toLowerCase())
      )
      .map((tag) => tag.id);

    return ids.length > 0 ? ids : ["__no_match__"];
  }, [selectedTags, tags]);

  const selectedTagOptions = useMemo(() => {
    const normalized = selectedTags.map((t) => t.trim().toLowerCase());
    return tags.filter(
      (tag) =>
        normalized.includes(tag.id.toLowerCase()) || normalized.includes(tag.name.toLowerCase())
    );
  }, [selectedTags, tags]);
  const {
    data: tasksResponse,
    isLoading,
    isFetching: isTasksFetching,
    isError,
  } = useGetTasksQuery({
    page,
    limit: pageSize,
    sortBy,
    sortOrder,
    statuses: selectedStatuses,
    priorities: selectedPriorities,
    tags: selectedTagIds,
    search: debouncedSearchValue,
  });
  const tasks = tasksResponse?.items ?? [];
  const total = tasksResponse?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const tagNameById = useMemo(
    () =>
      tags.reduce<Record<string, string>>((acc, tag) => {
        acc[tag.id] = tag.name;
        return acc;
      }, {}),
    [tags]
  );
  const isInitialLoading = isLoading || isTagsLoading;
  const isRefetching = isTasksFetching || isTagsFetching;
  const hasError = isError || isTagsError;
  const isSortMenuOpen = Boolean(sortMenuAnchorEl);
  const isFilterMenuOpen = Boolean(filterMenuAnchorEl);

  useEffect(() => {
    if (hasError && !hadLoadErrorRef.current) {
      showAlert({
        type: "error",
        message: "Failed to load tasks data. Please try again.",
      });
      hadLoadErrorRef.current = true;
    }

    if (!hasError) {
      hadLoadErrorRef.current = false;
    }
  }, [hasError, showAlert]);

  useEffect(() => {
    setCookieValue(SORT_COOKIE_KEY, sortValue);
  }, [sortValue]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearchValue(searchValue);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [searchValue]);

  useEffect(() => {
    setCookieValue(
      FILTERS_COOKIE_KEY,
      JSON.stringify({
        statuses: selectedStatuses,
        priorities: selectedPriorities,
        tags: selectedTags,
        search: searchValue,
      })
    );
  }, [searchValue, selectedPriorities, selectedStatuses, selectedTags]);

  const toggleStatus = (status: TaskStatus) => {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((item) => item !== status) : [...prev, status]
    );
    setPage(1);
  };

  const togglePriority = (priority: TaskPriority) => {
    setSelectedPriorities((prev) =>
      prev.includes(priority) ? prev.filter((item) => item !== priority) : [...prev, priority]
    );
    setPage(1);
  };

  const resetFilters = () => {
    setSelectedStatuses([...STATUS_OPTIONS]);
    setSelectedPriorities([...PRIORITY_OPTIONS]);
    setSelectedTags([]);
    setPage(1);
  };

  const addTagFilterByChip = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
    setPage(1);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <AppBreadcrumbs items={[{ label: "Home", to: "/" }, { label: "Tasks" }]} />
      <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="h4">Tasks Table</Typography>
          <Tooltip title="Create task" arrow>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => router.push("/task/new")}
              sx={{
                backgroundColor: "success.light",
                color: "white",
                boxShadow: "none",
                "&:hover": {
                  backgroundColor: "success.light",
                  boxShadow: "none",
                },
                textTransform: "none",
                fontWeight: 400,
                borderRadius: 1,
                paddingX: 1.5,
              }}
            >
              Create task
            </Button>
          </Tooltip>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box sx={{ minWidth: 330, display: "flex", justifyContent: "flex-end" }}>
            {!isInitialLoading && !hasError && totalPages > 1 && (
              <Pagination
                page={page}
                count={totalPages}
                color="primary"
                siblingCount={1}
                boundaryCount={1}
                onChange={(_, value) => setPage(value)}
                sx={{
                  "& .MuiPaginationItem-root.Mui-selected": {
                    bgcolor: "grey.400",
                    color: "#fff",
                  },
                  "& .MuiPaginationItem-root.Mui-selected:hover": {
                    bgcolor: "grey.500",
                  },
                }}
              />
            )}
          </Box>
          {!isInitialLoading && !hasError && (
            <>
              <Tooltip title="Sort by..." arrow>
                <IconButton
                  aria-label="Sort tasks"
                  onClick={(event) => setSortMenuAnchorEl(event.currentTarget)}
                >
                  <SortIcon />
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={sortMenuAnchorEl}
                open={isSortMenuOpen}
                onClose={() => setSortMenuAnchorEl(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <Box sx={{ p: 2, width: 280 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                    Sort by
                  </Typography>
                  <FormControl size="small" fullWidth>
                    <Select
                      value={sortValue}
                      onChange={(event) => {
                        setSortValue(event.target.value);
                        setPage(1);
                      }}
                    >
                      <MenuItem value="createdAt_desc">Created date: newest first</MenuItem>
                      <MenuItem value="createdAt_asc">Created date: oldest first</MenuItem>
                      <MenuItem value="deadline_asc">Deadline: closest first</MenuItem>
                      <MenuItem value="deadline_desc">Deadline: farthest first</MenuItem>
                      <MenuItem value="priority_asc">Priority: high to low</MenuItem>
                      <MenuItem value="priority_desc">Priority: low to high</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Menu>
              <Tooltip title="Filter by..." arrow>
                <IconButton
                  aria-label="Filter tasks"
                  onClick={(event) => setFilterMenuAnchorEl(event.currentTarget)}
                >
                  <FilterAltIcon />
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={filterMenuAnchorEl}
                open={isFilterMenuOpen}
                onClose={() => setFilterMenuAnchorEl(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <Box sx={{ p: 2, width: 280 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 1.5,
                    }}
                  >
                    <Typography variant="subtitle2">Filter by status</Typography>
                    <Tooltip title="Reset filters" arrow>
                      <IconButton
                        aria-label="Reset filters"
                        size="small"
                        onClick={() => {
                          resetFilters();
                        }}
                      >
                        <FilterAltOffIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {STATUS_OPTIONS.map((status) => (
                      <Button
                        key={status}
                        size="small"
                        variant={selectedStatuses.includes(status) ? "contained" : "outlined"}
                        onClick={() => toggleStatus(status)}
                      >
                        {statusLabelMap[status]}
                      </Button>
                    ))}
                  </Box>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                    Filter by priority
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {PRIORITY_OPTIONS.map((priority) => (
                      <Button
                        key={priority}
                        size="small"
                        variant={selectedPriorities.includes(priority) ? "contained" : "outlined"}
                        onClick={() => togglePriority(priority)}
                      >
                        {priorityLabelMap[priority]}
                      </Button>
                    ))}
                  </Box>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                    Filter by tags
                  </Typography>
                  <Autocomplete
                    multiple
                    disableCloseOnSelect
                    size="small"
                    options={tags}
                    value={selectedTagOptions}
                    loading={isTagsLoading}
                    getOptionLabel={(option) => option.name}
                    isOptionEqualToValue={(opt, val) => opt.id === val.id}
                    onChange={(_event, newValue) => {
                      const next = newValue.map((t) => t.name);
                      setSelectedTags(Array.from(new Set(next)));
                      setPage(1);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Select tags"
                        label="Tags"
                        sx={{ minWidth: 0 }}
                      />
                    )}
                  />
                </Box>
              </Menu>
            </>
          )}
        </Box>
      </Box>
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search tasks by name..."
          value={searchValue}
          onChange={(event) => {
            setSearchValue(event.target.value);
            setPage(1);
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: searchValue ? (
              <InputAdornment position="end">
                <IconButton
                  aria-label="Clear search query"
                  edge="end"
                  size="small"
                  onClick={() => {
                    setSearchValue("");
                    setPage(1);
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
        />
      </Box>

      {(isInitialLoading || (!hasError && isRefetching)) && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: (theme) => theme.zIndex.tooltip + 1,
            pointerEvents: "none",
          }}
        >
          <LinearProgress />
        </Box>
      )}

      {isInitialLoading ? (
        <Box sx={{ minHeight: "60vh" }} />
      ) : hasError ? (
        <Typography color="error">Failed to load tasks.</Typography>
      ) : tasks.length === 0 ? (
        <Typography>No tasks found.</Typography>
      ) : (
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(3, minmax(0, 1fr))",
            },
            transition: "opacity 0.2s ease",
            opacity: isTasksFetching ? 0.65 : 1,
          }}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              tagNameById={tagNameById}
              onClick={() => router.push(`/task/${task.id}`)}
              onTagClick={addTagFilterByChip}
            />
          ))}
        </Box>
      )}
    </Container>
  );
}
