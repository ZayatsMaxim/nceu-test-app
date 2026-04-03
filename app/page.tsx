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
  Stack,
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
import CloudOffIcon from "@mui/icons-material/CloudOff";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AppBreadcrumbs from "@/app/components/ui/app-breadcrumbs";
import TaskCard from "@/app/components/task/task-card";
import { useErrorAlert } from "@/app/shared/hooks/use-error-alert";
import { useGetTagsQuery, useGetTasksQuery } from "@/app/store/api";
import { priorityLabelMap, statusLabelMap, PRIORITY_OPTIONS, STATUS_OPTIONS } from "@/app/shared/constants";
import { useTaskFilters } from "@/app/shared/hooks/use-task-filters";
import { useTaskSort } from "@/app/shared/hooks/use-task-sort";
import { useTagNameMap } from "@/app/shared/hooks/use-tag-name-map";

export default function TaskListPage() {
  const router = useRouter();
  const filters = useTaskFilters();
  const sort = useTaskSort();
  const [sortMenuAnchorEl, setSortMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [filterMenuAnchorEl, setFilterMenuAnchorEl] = useState<null | HTMLElement>(null);

  const {
    data: tags = [],
    isLoading: isTagsLoading,
    isFetching: isTagsFetching,
    isError: isTagsError,
  } = useGetTagsQuery();

  const { selectedTagIds, selectedTagOptions } = useMemo(() => {
    const normalizedInput = filters.selectedTags.map((tag) => tag.trim().toLowerCase());
    const matched = tags.filter(
      (tag) =>
        normalizedInput.includes(tag.id.toLowerCase()) ||
        normalizedInput.includes(tag.name.toLowerCase()),
    );

    const selectedTagOptions = matched;
    const selectedTagIds =
      filters.selectedTags.length === 0
        ? []
        : matched.length > 0
          ? matched.map((tag) => tag.id)
          : ["__no_match__"];

    return { selectedTagIds, selectedTagOptions };
  }, [filters.selectedTags, tags]);

  const {
    data: tasksResponse,
    isLoading,
    isFetching: isTasksFetching,
    isError,
  } = useGetTasksQuery({
    page: filters.page,
    limit: filters.pageSize,
    sortBy: sort.sortBy,
    sortOrder: sort.sortOrder,
    statuses: filters.selectedStatuses,
    priorities: filters.selectedPriorities,
    tags: selectedTagIds,
    search: filters.debouncedSearch,
  });

  const tasks = tasksResponse?.items ?? [];
  const total = tasksResponse?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / filters.pageSize));
  const safePage = Math.min(filters.page, totalPages);
  const tagNameById = useTagNameMap(tags);

  const isInitialLoading = isLoading || isTagsLoading;
  const isRefetching = isTasksFetching || isTagsFetching;
  const hasError = isError || isTagsError;
  const isSortMenuOpen = Boolean(sortMenuAnchorEl);
  const isFilterMenuOpen = Boolean(filterMenuAnchorEl);

  useErrorAlert(hasError, "Failed to load tasks data. Please try again.");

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
                page={safePage}
                count={totalPages}
                color="primary"
                siblingCount={1}
                boundaryCount={1}
                onChange={(_, value) => filters.setPage(value)}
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
                      value={sort.sortValue}
                      onChange={(event) => {
                        sort.setSortValue(event.target.value);
                        filters.setPage(1);
                      }}
                    >
                      <MenuItem value="createdAt_desc">Created date: newest first</MenuItem>
                      <MenuItem value="createdAt_asc">Created date: oldest first</MenuItem>
                      <MenuItem value="deadline_asc">Deadline: closest first</MenuItem>
                      <MenuItem value="deadline_desc">Deadline: farthest first</MenuItem>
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
                          filters.resetFilters();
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
                        variant={filters.selectedStatuses.includes(status) ? "contained" : "outlined"}
                        onClick={() => filters.toggleStatus(status)}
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
                        variant={filters.selectedPriorities.includes(priority) ? "contained" : "outlined"}
                        onClick={() => filters.togglePriority(priority)}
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
                      filters.setSelectedTags(Array.from(new Set(next)));
                      filters.setPage(1);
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
          value={filters.searchValue}
          onChange={(event) => {
            filters.setSearchValue(event.target.value);
            filters.setPage(1);
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: filters.searchValue ? (
              <InputAdornment position="end">
                <IconButton
                  aria-label="Clear search query"
                  edge="end"
                  size="small"
                  onClick={() => {
                    filters.setSearchValue("");
                    filters.setPage(1);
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
        <Stack alignItems="center" justifyContent="center" sx={{ minHeight: "60vh" }}>
          <CloudOffIcon sx={{ fontSize: 96, color: "grey.400", mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            Failed to load tasks
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please check your connection and try again.
          </Typography>
        </Stack>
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
              onTagClick={filters.addTagFilter}
            />
          ))}
        </Box>
      )}
    </Container>
  );
}
