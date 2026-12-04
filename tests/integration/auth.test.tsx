// Integração: rotas + AuthProvider + telas de login, cadastro e recuperação de senha,
// conversando com o Supabase simulado.
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { fakeSupabase } from "../helpers/fakeSupabase";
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

  it("cadastro com confirmação de e-mail avisa para checar a caixa de entrada", async () => {
    fakeSupabase.confirmaEmail = true;
    const user = userEvent.setup();
    renderApp("/");

    await user.click(await screen.findByRole("button", { name: "Criar conta" }));
    await user.type(screen.getByLabelText("E-mail"), "nova@teste.com");
    await user.type(screen.getByLabelText("Senha"), "abcdef");
    await user.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(await screen.findByRole("status")).toHaveTextContent("link de confirmação");
    expect(fakeSupabase.contas.some((c) => c.email === "nova@teste.com")).toBe(true);
  });

  it("recusa cadastro de e-mail que já existe", async () => {
    const user = userEvent.setup();
    renderApp("/");

    await user.click(await screen.findByRole("button", { name: "Criar conta" }));
    await user.type(screen.getByLabelText("E-mail"), "ana@teste.com");
    await user.type(screen.getByLabelText("Senha"), "123456");
    await user.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("já tem cadastro");
  });

  it("'Esqueci minha senha' pede o e-mail e dispara o link de recuperação", async () => {
    const user = userEvent.setup();
    renderApp("/");

    await user.click(await screen.findByRole("button", { name: "Esqueci minha senha" }));
    expect(screen.getByRole("heading", { name: "Recuperar senha" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Senha")).not.toBeInTheDocument();

    await user.type(screen.getByLabelText("E-mail"), "ana@teste.com");
    await user.click(screen.getByRole("button", { name: "Enviar link" }));

    expect(await screen.findByRole("status")).toHaveTextContent("enviamos um link");
    expect(fakeSupabase.emailsDeRecuperacao).toEqual(["ana@teste.com"]);
  });

  it("/redefinir-senha sem sessão mostra link inválido", async () => {
    renderApp("/redefinir-senha");
    expect(await screen.findByText("Este link é inválido ou expirou.")).toBeInTheDocument();
  });

  it("/redefinir-senha com sessão de recuperação salva a nova senha e abre o app", async () => {
    fakeSupabase.loginDireto("ana@teste.com");
    const user = userEvent.setup();
    renderApp("/redefinir-senha");

    await user.type(await screen.findByLabelText("Nova senha"), "novasenha1");
    await user.click(screen.getByRole("button", { name: "Salvar senha" }));

    expect(await screen.findByText(/ainda não avaliou nenhum local/i)).toBeInTheDocument();
    expect(fakeSupabase.senhaAtualizada).toBe("novasenha1");
  });

  it("'Sair' encerra a sessão e volta para a tela de entrada", async () => {
    fakeSupabase.loginDireto("ana@teste.com");
    const user = userEvent.setup();
    renderApp("/");

    await screen.findByText("ana@teste.com");
    await user.click(screen.getByRole("button", { name: "Sair" }));

    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
    expect(fakeSupabase.session).toBeNull();
  });
  it("tem o olhinho para ver a senha no login e na redefinição de senha", async () => {
    const user = userEvent.setup();
    renderApp("/");

    await user.type(await screen.findByLabelText("Senha"), "segredo");
    await user.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "text");
  });

  it("/redefinir-senha também permite ver a nova senha", async () => {
    fakeSupabase.loginDireto("ana@teste.com");
    const user = userEvent.setup();
    renderApp("/redefinir-senha");

    const campo = await screen.findByLabelText("Nova senha");
    await user.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(campo).toHaveAttribute("type", "text");
  });
});