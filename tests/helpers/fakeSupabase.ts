// Supabase em memória para os testes de integração.
// Imita o que importa para o app: Auth (sessão + eventos) e a tabela `places`
// com as mesmas regras do banco real (RLS por usuário, nome único por categoria, erros 42501 e 23505).
import type { Session, User } from "@supabase/supabase-js";

type Linha = {
  id: string;
  user_id: string;
  nome: string;
  categoria: string;
  nota: number;
  ordem: number;
};
type Resultado = { data: unknown; error: { message: string; code?: string } | null };
type Operacao = "select" | "insert" | "update" | "delete";
type Ouvinte = (evento: string, session: Session | null) => void;
type Conta = { id: string; email: string; password: string };
export type NovoLugar = { nome: string; categoria: string; nota: number };

const publico = ({ id, nome, categoria, nota }: Linha) => ({ id, nome, categoria, nota });

class Consulta implements PromiseLike<Resultado> {
  private op: Operacao = "select";
  private payload: Record<string, unknown> = {};
  private filtros: [string, unknown][] = [];

  constructor(private db: FakeSupabase) {}

  select() {
    return this;
  }
  order() {
    return this;
  }
  single() {
    return this;
  }
  insert(payload: Record<string, unknown>) {
    this.op = "insert";
    this.payload = payload;
    return this;
  }
  update(payload: Record<string, unknown>) {
    this.op = "update";
    this.payload = payload;
    return this;
  }
  delete() {
    this.op = "delete";
    return this;
  }
  eq(coluna: string, valor: unknown) {
    this.filtros.push([coluna, valor]);
    return this;
  }

  then<A = Resultado, B = never>(
    onfulfilled?: ((valor: Resultado) => A | PromiseLike<A>) | null,
    onrejected?: ((motivo: unknown) => B | PromiseLike<B>) | null
  ): PromiseLike<A | B> {
    return Promise.resolve(this.executar()).then(onfulfilled, onrejected);
  }

  private executar(): Resultado {
    const { db } = this;
    if (db.falhas.delete(this.op)) {
      return { data: null, error: { message: "falha simulada", code: "XX000" } };
    }
    const dono = db.session?.user.id;
    if (!dono) {
      return {
        data: null,
        error: { message: "permission denied for table places", code: "42501" },
      };
    }

    const minhas = db.linhas.filter((l) => l.user_id === dono); // RLS: só as linhas do usuário
    const alvo = minhas.filter((l) => this.filtros.every(([c, v]) => l[c as keyof Linha] === v));

    switch (this.op) {
      case "select":
        return { data: [...minhas].sort((a, b) => b.ordem - a.ordem).map(publico), error: null };
      case "insert": {
        const novo = this.payload as NovoLugar;
        const repetido = minhas.some(
          (l) =>
            l.categoria === novo.categoria &&
            l.nome.trim().toLowerCase() === novo.nome.trim().toLowerCase()
        );
        if (repetido) return { data: null, error: { message: "duplicate key", code: "23505" } };
        return { data: publico(db.adicionar(dono, novo)), error: null };
      }
      case "update":
        alvo.forEach((l) => Object.assign(l, this.payload));
        return { data: null, error: null };
      case "delete":
        db.linhas = db.linhas.filter((l) => !alvo.includes(l));
        return { data: null, error: null };
    }
  }
}

class FakeSupabase {
  contas: Conta[] = [];
  linhas: Linha[] = [];
  session: Session | null = null;
  confirmaEmail = false;
  emailsDeRecuperacao: string[] = [];
  senhaAtualizada: string | null = null;
  falhas = new Set<Operacao>();
  private ouvintes = new Set<Ouvinte>();
  private contador = 0;

  constructor() {
    this.reset();
  }

  // ---------- ajudas para os testes ----------
  reset() {
    this.contas = [
      { id: "user-ana", email: "ana@teste.com", password: "123456" },
      { id: "user-bia", email: "bia@teste.com", password: "654321" },
    ];
    this.linhas = [];
    this.session = null;
    this.confirmaEmail = false;
    this.emailsDeRecuperacao = [];
    this.senhaAtualizada = null;
    this.falhas.clear();
    this.contador = 0;
  }

  /** Deixa o usuário já logado antes de o app abrir. */
  loginDireto(email: string) {
    this.session = this.criarSessao(this.contaDe(email));
  }

  semear(email: string, lugares: NovoLugar[]) {
    const { id } = this.contaDe(email);
    lugares.forEach((l) => this.adicionar(id, l));
  }

  /** A próxima operação desse tipo falha uma vez (simula banco fora do ar). */
  falharProxima(op: Operacao) {
    this.falhas.add(op);
  }

  adicionar(userId: string, lugar: NovoLugar): Linha {
    const linha = {
      id: `lugar-${++this.contador}`,
      user_id: userId,
      ...lugar,
      ordem: this.contador,
    };
    this.linhas.push(linha);
    return linha;
  }

  // ---------- API usada pelo app ----------
  auth = {
    getSession: async () => ({ data: { session: this.session } }),

    onAuthStateChange: (ouvinte: Ouvinte) => {
      this.ouvintes.add(ouvinte);
      return { data: { subscription: { unsubscribe: () => this.ouvintes.delete(ouvinte) } } };
    },

    signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
      const conta = this.contas.find((c) => c.email === email && c.password === password);
      if (!conta) {
        return {
          data: { user: null, session: null },
          error: { message: "Invalid login credentials" },
        };
      }
      this.session = this.criarSessao(conta);
      this.emitir("SIGNED_IN");
      return { data: { user: this.session.user, session: this.session }, error: null };
    },

    signUp: async ({ email, password }: { email: string; password: string }) => {
      if (this.contas.some((c) => c.email === email)) {
        return {
          data: { user: null, session: null },
          error: { message: "User already registered" },
        };
      }
      const conta = { id: `user-${email}`, email, password };
      this.contas.push(conta);
      if (this.confirmaEmail) return { data: { user: null, session: null }, error: null };
      this.session = this.criarSessao(conta);
      this.emitir("SIGNED_IN");
      return { data: { user: this.session.user, session: this.session }, error: null };
    },

    signOut: async () => {
      this.session = null;
      this.emitir("SIGNED_OUT");
      return { error: null };
    },

    resetPasswordForEmail: async (email: string) => {
      this.emailsDeRecuperacao.push(email);
      return { data: {}, error: null };
    },

    updateUser: async ({ password }: { password: string }) => {
      this.senhaAtualizada = password;
      return { data: {}, error: null };
    },
  };

  from() {
    return new Consulta(this);
  }

  // ---------- internos ----------
  private contaDe(email: string): Conta {
    const conta = this.contas.find((c) => c.email === email);
    if (!conta) throw new Error(`Conta de teste inexistente: ${email}`);
    return conta;
  }

  private criarSessao(conta: Conta) {
    return { user: { id: conta.id, email: conta.email } as User } as unknown as Session;
  }

  private emitir(evento: string) {
    this.ouvintes.forEach((o) => o(evento, this.session));
  }
}

export const fakeSupabase = new FakeSupabase();
