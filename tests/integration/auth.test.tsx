// Integração: rotas + AuthProvider + telas de login, cadastro e recuperação de senha,
// conversando com o Supabase simulado.
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderApp } from "../helpers/renderApp";

async function entrar(user: ReturnType<typeof userEvent.setup>, email: string, senha: string) {
  await user.type(screen.getByLabelText("E-mail"), email);
  await user.type(screen.getByLabelText("Senha"), senha);
  await user.click(screen.getByRole("button", { name: "Entrar" }));
}

describe("autenticação (integração)", () => {
  it("leva o visitante para /entrar e abre o app depois do login", async () => {
    const user = userEvent.setup();
    renderApp("/locais"); // rota protegida, sem sessão

    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
    await entrar(user, "ana@teste.com", "123456");

    expect(await screen.findByText("ana@teste.com")).toBeInTheDocument();
    expect(await screen.findByText(/ainda não avaliou nenhum local/i)).toBeInTheDocument();
  });

  it("mostra erro claro e continua na tela de entrada com senha errada", async () => {
    const user = userEvent.setup();
    renderApp("/");

    await screen.findByRole("heading", { name: "Entrar" });
    await entrar(user, "ana@teste.com", "senha-errada");

    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou senha incorretos.");
    expect(screen.getByRole("heading", { name: "Entrar" })).toBeInTheDocument();
  });
});