import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StarsSelect } from "../../src/components/Stars";

describe("StarsSelect", () => {
  it("chama onChange com a estrela clicada", async () => {
    const onChange = vi.fn();
    render(<StarsSelect value={0} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "4 estrelas" }));
    expect(onChange).toHaveBeenCalledWith(4);
  });
});