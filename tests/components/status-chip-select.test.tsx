import { describe, it, expect, vi } from "vitest";
import type { ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import StatusChipSelect from "@/app/components/ui/status-chip-select";

const theme = createTheme({});

function renderWithTheme(ui: ReactElement) {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
}

describe("StatusChipSelect", () => {
  it("renders current value and calls onChange when another option is selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    renderWithTheme(
      <StatusChipSelect
        value="todo"
        options={[
          { value: "todo", label: "To do" },
          { value: "done", label: "Done", color: "success.main" },
        ]}
        onChange={onChange}
      />,
    );

    expect(screen.getByRole("combobox")).toHaveTextContent("To do");

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Done" }));

    expect(onChange).toHaveBeenCalledWith("done");
  });

  it("is not interactive when disabled", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    renderWithTheme(
      <StatusChipSelect
        value="a"
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
        disabled
        onChange={onChange}
      />,
    );

    const combobox = screen.getByRole("combobox");
    expect(combobox).toHaveAttribute("aria-disabled", "true");
    await user.click(combobox);
    expect(onChange).not.toHaveBeenCalled();
  });
});
