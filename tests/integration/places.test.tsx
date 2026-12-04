// Integração: páginas de locais + TanStack Query + rotas + AuthProvider,
// com o Supabase simulado aplicando as mesmas regras do banco (RLS, duplicidade).
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { fakeSupabase, type NovoLugar } from "../helpers/fakeSupabase";
import { renderApp } from "../helpers/renderApp";

const ANA: NovoLugar[] = [
  { nome: "Pizzaria Boa", categoria: "Pizza", nota: 5 },
  { nome: "Pastel do Zé", categoria: "Pastel", nota: 2 },
  { nome: "Pizza Lenta", categoria: "Pizza", nota: 3 },
];

type Usuario = ReturnType<typeof userEvent.setup>;
const irPara = (user: Usuario, aba: string) => user.click(screen.getByRole("link", { name: aba }));

beforeEach(() => fakeSupabase.loginDireto("ana@teste.com"));

describe("locais (integração)", () => {
  it("cada usuário vê só a própria lista, inclusive ao trocar de conta", async () => {
    fakeSupabase.semear("ana@teste.com", ANA);
    fakeSupabase.semear("bia@teste.com", [
      { nome: "Hambúrguer da Bia", categoria: "Hamburguer", nota: 4 },
    ]);
    const user = userEvent.setup();
    // o dashboard é carregado sob demanda (lazy); pré-carregar evita depender da velocidade da máquina
    await import("../../src/features/dashboard/DashboardPage");
    renderApp("/");

    // dashboard da Ana calculado a partir dos dados dela
    const card = (await screen.findByText("Locais avaliados")).parentElement!;
    expect(card).toHaveTextContent("3");
    expect(screen.getByText(/Pizza \(2\)/)).toBeInTheDocument();

    await irPara(user, "Todos os locais");
    expect(await screen.findByText("Pizzaria Boa")).toBeInTheDocument();
    expect(screen.queryByText("Hambúrguer da Bia")).not.toBeInTheDocument();

    // troca para a conta da Bia na mesma aba
    await user.click(screen.getByRole("button", { name: "Sair" }));
    await screen.findByRole("heading", { name: "Entrar" });
    await user.type(screen.getByLabelText("E-mail"), "bia@teste.com");
    await user.type(screen.getByLabelText("Senha"), "654321");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    await screen.findByText("bia@teste.com");
    await irPara(user, "Todos os locais");
    expect(await screen.findByText("Hambúrguer da Bia")).toBeInTheDocument();
    expect(screen.queryByText("Pizzaria Boa")).not.toBeInTheDocument();
  });

  it("adiciona um local pelo formulário e ele aparece na lista", async () => {
    const user = userEvent.setup();
    renderApp("/novo");

    const botao = await screen.findByRole("button", { name: /adicionar local/i });
    expect(botao).toBeDisabled(); // sem nome e nota

    await user.type(screen.getByLabelText("Nome do local"), "Sabor Novo");
    await user.selectOptions(screen.getByLabelText("Categoria"), "Pizza");
    await user.click(screen.getByRole("button", { name: "4 estrelas" }));
    expect(botao).toBeEnabled();
    await user.click(botao);

    expect(await screen.findByText('"Sabor Novo" adicionado à comanda')).toBeInTheDocument();
    expect(fakeSupabase.linhas).toHaveLength(1);
    expect(screen.getByLabelText("Nome do local")).toHaveValue(""); // formulário limpo

    await irPara(user, "Todos os locais");
    expect(await screen.findByText("Sabor Novo")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Nota 4 de 5" })).toBeInTheDocument();
  });

  it("avisa quando o local já existe na mesma categoria", async () => {
    fakeSupabase.semear("ana@teste.com", [{ nome: "Pizzaria Boa", categoria: "Pizza", nota: 5 }]);
    const user = userEvent.setup();
    renderApp("/novo");

    await user.type(await screen.findByLabelText("Nome do local"), "pizzaria boa");
    await user.selectOptions(screen.getByLabelText("Categoria"), "Pizza");
    await user.click(screen.getByRole("button", { name: "3 estrelas" }));
    await user.click(screen.getByRole("button", { name: /adicionar local/i }));

    expect(
      await screen.findByText("Você já avaliou esse local nessa categoria.")
    ).toBeInTheDocument();
    expect(fakeSupabase.linhas).toHaveLength(1);
  });

  it("edita a nota de um local", async () => {
    fakeSupabase.semear("ana@teste.com", [{ nome: "Pizzaria Boa", categoria: "Pizza", nota: 3 }]);
    const user = userEvent.setup();
    renderApp("/locais");

    await screen.findByText("Pizzaria Boa");
    await user.click(screen.getByRole("button", { name: "Editar" }));
    await user.click(screen.getByRole("button", { name: "5 estrelas" }));
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByRole("img", { name: "Nota 5 de 5" })).toBeInTheDocument();
    await waitFor(() => expect(fakeSupabase.linhas[0].nota).toBe(5));
  });

  it("desfaz a edição e avisa quando o banco recusa", async () => {
    fakeSupabase.semear("ana@teste.com", [{ nome: "Pizzaria Boa", categoria: "Pizza", nota: 3 }]);
    const user = userEvent.setup();
    renderApp("/locais");

    await screen.findByText("Pizzaria Boa");
    await user.click(screen.getByRole("button", { name: "Editar" }));
    await user.click(screen.getByRole("button", { name: "5 estrelas" }));
    fakeSupabase.falharProxima("update");
    fakeSupabase.falharProxima("select"); // o refetch também falha: só o rollback devolve a nota antiga
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Não foi possível salvar a edição.")).toBeInTheDocument();
    expect(await screen.findByRole("img", { name: "Nota 3 de 5" })).toBeInTheDocument();
    expect(fakeSupabase.linhas[0].nota).toBe(3);
  });

  it("exclui um local depois da confirmação", async () => {
    fakeSupabase.semear("ana@teste.com", [{ nome: "Pizzaria Boa", categoria: "Pizza", nota: 3 }]);
    const user = userEvent.setup();
    renderApp("/locais");

    await screen.findByText("Pizzaria Boa");
    await user.click(screen.getByRole("button", { name: "Excluir" }));
    expect(fakeSupabase.linhas).toHaveLength(1); // ainda pede confirmação
    await user.click(screen.getByRole("button", { name: "Excluir" }));

    expect(await screen.findByText("Nenhum local encontrado.")).toBeInTheDocument();
    expect(fakeSupabase.linhas).toHaveLength(0);
  });

  it("busca, filtra por categoria e ordena a lista", async () => {
    fakeSupabase.semear("ana@teste.com", ANA);
    const user = userEvent.setup();
    renderApp("/locais");
    await screen.findByText("Pizzaria Boa");

    await user.type(screen.getByLabelText("Buscar por nome"), "pizz");
    expect(screen.getByText("Pizzaria Boa")).toBeInTheDocument();
    expect(screen.getByText("Pizza Lenta")).toBeInTheDocument();
    expect(screen.queryByText("Pastel do Zé")).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText("Buscar por nome"));
    await user.selectOptions(screen.getByLabelText("Filtrar por categoria"), "Pastel");
    expect(screen.getByText("Pastel do Zé")).toBeInTheDocument();
    expect(screen.queryByText("Pizzaria Boa")).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Filtrar por categoria"), "Todas");
    await user.selectOptions(screen.getByLabelText("Ordenar por"), "nome");
    const nomes = screen
      .getAllByText(/^(Pastel do Zé|Pizza Lenta|Pizzaria Boa)$/)
      .map((el) => el.textContent);
    expect(nomes).toEqual(["Pastel do Zé", "Pizza Lenta", "Pizzaria Boa"]);
  });
  it("mostra erro de carregamento e recarrega ao clicar em 'Tentar de novo'", async () => {
    fakeSupabase.semear("ana@teste.com", ANA);
    fakeSupabase.falharProxima("select");
    const user = userEvent.setup();
    renderApp("/locais");

    expect(await screen.findByText(/não foi possível carregar seus locais/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));

    expect(await screen.findByText("Pizzaria Boa")).toBeInTheDocument();
  });
});
