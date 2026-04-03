import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ComponentProps } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { appTheme } from "@/app/theme";
import TaskCard from "@/app/components/task/task-card";
import type { Task } from "@/app/entities/types";

const handleStatusChange = vi.fn();
const handlePriorityChange = vi.fn();

vi.mock("@/app/shared/hooks/use-task-quick-actions", () => ({
  useTaskQuickActions: () => ({
    handleStatusChange,
    handlePriorityChange,
    isStatusUpdating: false,
    isPriorityUpdating: false,
  }),
}));

const baseTask: Task = {
  id: "1",
  title: "My task title",
  description: "Task description body",
  status: "todo",
  priority: "medium",
  deadline: "2099-12-31",
  tags: ["tag-id-1"],
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: "2025-01-01T00:00:00.000Z",
};

function renderCard(
  props: Partial<ComponentProps<typeof TaskCard>> & { task?: Task } = {},
) {
  const { task = baseTask, ...rest } = props;
  return render(
    <ThemeProvider theme={appTheme}>
      <TaskCard task={task} {...rest} />
    </ThemeProvider>,
  );
}

describe("TaskCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders title, description, deadline and placeholder when no description", () => {
    renderCard({
      task: { ...baseTask, description: undefined },
    });

    expect(screen.getByText("My task title")).toBeInTheDocument();
    expect(screen.getByText("No description")).toBeInTheDocument();
    expect(screen.getByText(/Deadline:/)).toBeInTheDocument();
  });

  it("shows tag label from tagNameById", () => {
    renderCard({ tagNameById: { "tag-id-1": "React" } });

    expect(screen.getByText("React")).toBeInTheDocument();
  });

  it("calls onClick when card is clicked", () => {
    const onClick = vi.fn();
    renderCard({ onClick });

    const title = screen.getByText("My task title");
    const card = title.closest(".MuiCard-root");
    expect(card).toBeTruthy();
    fireEvent.click(card!);

    expect(onClick).toHaveBeenCalledOnce();
  });

  it("calls onTagClick with resolved name when chip is clicked", () => {
    const onTagClick = vi.fn();
    renderCard({ tagNameById: { "tag-id-1": "Vue" }, onTagClick });

    fireEvent.click(screen.getByText("Vue"));

    expect(onTagClick).toHaveBeenCalledWith("Vue");
  });

  it("shows hint when onClick is provided", () => {
    renderCard({ onClick: vi.fn() });
    expect(screen.getByText("Click to see more...")).toBeInTheDocument();
  });

  it("does not show hint when onClick is omitted", () => {
    renderCard();
    expect(screen.queryByText("Click to see more...")).not.toBeInTheDocument();
  });
});
