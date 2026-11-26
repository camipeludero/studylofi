import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import FontSelect from "./FontSelect";

const options = [
  { value: "a", label: "Alpha", family: "serif" },
  { value: "b", label: "Beta", family: "monospace" },
];

const setup = () => {
  const onChange = vi.fn();
  const onAddCustom = vi.fn();
  render(<FontSelect options={options} value="a" onChange={onChange} onAddCustom={onAddCustom} />);
  return { onChange, onAddCustom, button: screen.getByRole("button", { name: "Font" }) };
};

describe("<FontSelect /> keyboard", () => {
  it("ArrowDown opens on the selected option; Enter picks the next one", async () => {
    const { onChange, button } = setup();
    button.focus();
    await userEvent.keyboard("{ArrowDown}");
    const list = screen.getByRole("listbox");
    expect(list).toHaveFocus();
    expect(list.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: /Alpha/ }).id);

    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("b");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });

  it("End + Enter triggers Custom font…", async () => {
    const { onAddCustom, onChange, button } = setup();
    button.focus();
    await userEvent.keyboard("{ArrowDown}{End}{Enter}");
    expect(onAddCustom).toHaveBeenCalledOnce();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("Escape closes without choosing", async () => {
    const { onChange, button } = setup();
    await userEvent.click(button);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("clicking outside closes", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Font" }));
    await userEvent.click(document.body);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
