import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import PasswordInput from "../../src/components/PasswordInput";

function Exemplo() {
  const [senha, setSenha] = useState("");
  return (
    <>
      <label htmlFor="s">Senha</label>
      <PasswordInput id="s" value={senha} onChange={setSenha} autoComplete="current-password" />
    </>
  );
}

describe("PasswordInput", () => {
  it("começa com a senha escondida", () => {
    render(<Exemplo />);
    expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Mostrar senha" })).toBeInTheDocument();
  });

  it("alterna entre mostrar e esconder a senha sem perder o que foi digitado", async () => {
    const user = userEvent.setup();
    render(<Exemplo />);
    await user.type(screen.getByLabelText("Senha"), "abc123");

    await user.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "text");
    expect(screen.getByLabelText("Senha")).toHaveValue("abc123");

    await user.click(screen.getByRole("button", { name: "Ocultar senha" }));
    expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "password");
  });
});