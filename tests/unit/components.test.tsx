import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import CategoriaBadge from "../../src/components/CategoriaBadge";
import { StarsDisplay, StarsSelect } from "../../src/components/Stars";

describe("StarsDisplay", () => {
  it("descreve a nota para leitores de tela", () => {
    render(<StarsDisplay nota={4} />);
    expect(screen.getByRole("img", { name: "Nota 4 de 5" })).toBeInTheDocument();
  });
});

describe("StarsSelect", () => {
  it("chama onChange com a estrela clicada", async () => {
    const onChange = vi.fn();
    render(<StarsSelect value={0} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "4 estrelas" }));
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it("marca apenas a estrela selecionada como pressionada", () => {
    render(<StarsSelect value={2} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "2 estrelas" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("button", { name: "3 estrelas" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("usa o singular na primeira estrela", () => {
    render(<StarsSelect value={0} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "1 estrela" })).toBeInTheDocument();
  });
});

describe("CategoriaBadge", () => {
  it("mostra o nome e aplica as cores da categoria", () => {
    render(<CategoriaBadge categoria="Pizza" />);
    const badge = screen.getByText("Pizza");
    expect(badge.style.getPropertyValue("--badge-color")).toBe("#B33A2E");
    expect(badge.style.getPropertyValue("--badge-bg")).toBe("#EFCAC5");
  });
});
