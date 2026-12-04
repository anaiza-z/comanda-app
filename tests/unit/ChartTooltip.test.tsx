import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ChartTooltip from "../../src/features/dashboard/ChartTooltip";

describe("ChartTooltip", () => {
  it("não renderiza nada quando está inativo ou sem dados", () => {
    const { container, rerender } = render(<ChartTooltip active={false} payload={[]} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<ChartTooltip active payload={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("mostra a média com estrela no gráfico de média", () => {
    render(<ChartTooltip active label="Pizza" payload={[{ name: "media", value: 4.5 }]} />);
    expect(screen.getByText("Pizza")).toBeInTheDocument();
    expect(screen.getByText("Média: 4.5★")).toBeInTheDocument();
  });

  it("mostra a quantidade de locais nos demais gráficos", () => {
    render(<ChartTooltip active label="Pizza" payload={[{ name: "count", value: 3 }]} />);
    expect(screen.getByText("3 local(is)")).toBeInTheDocument();
  });
});
