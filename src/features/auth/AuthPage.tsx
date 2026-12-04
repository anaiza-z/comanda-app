import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import type { AuthError } from "@supabase/supabase-js";
import { useAuth } from "./AuthContext";

type Modo = "entrar" | "criar" | "esqueci";

const TITULOS: Record<Modo, string> = {
  entrar: "Entrar",
  criar: "Criar conta",
  esqueci: "Recuperar senha",
};
const BOTOES: Record<Modo, string> = {
  entrar: "Entrar",
  criar: "Criar conta",
  esqueci: "Enviar link",
};

const ERROS: Record<string, string> = {
  "Invalid login credentials": "E-mail ou senha incorretos.",
  "User already registered": "Este e-mail já tem cadastro. Entre com a sua senha.",
  "Email not confirmed": "Confirme seu e-mail pelo link que enviamos antes de entrar.",
};

export default function AuthPage() {
  const { user, signIn, signUp, resetPassword } = useAuth();
  const [modo, setModo] = useState<Modo>("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function trocar(novo: Modo) {
    setModo(novo);
    setErro("");
    setAviso("");
  }

  async function enviar(): Promise<AuthError | null> {
    if (modo === "esqueci") {
      const { error } = await resetPassword(email);
      if (!error)
        setAviso("Se esse e-mail tiver conta, enviamos um link para criar uma nova senha.");
      return error;
    }
    if (modo === "criar") {
      const { error, data } = await signUp(email, senha);
      // com confirmação de e-mail ligada, o cadastro não devolve sessão
      if (!error && !data.session) setAviso("Enviamos um link de confirmação para o seu e-mail.");
      return error;
    }
    return (await signIn(email, senha)).error;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErro("");
    setAviso("");
    setEnviando(true);
    const error = await enviar();
    setEnviando(false);
    if (error) setErro(ERROS[error.message] ?? "Não foi possível continuar. Tente de novo.");
  }

  return (
    <form className="cmd-form-card" onSubmit={onSubmit}>
      <h2 className="cmd-auth-title">{TITULOS[modo]}</h2>
      {erro && (
        <div className="cmd-msg error" role="alert">
          {erro}
        </div>
      )}
      {aviso && (
        <div className="cmd-msg info" role="status">
          {aviso}
        </div>
      )}
      <div className="cmd-field">
        <label htmlFor="email">E-mail</label>
        <input
          id="email"
          className="cmd-input"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {modo !== "esqueci" && (
        <div className="cmd-field">
          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            className="cmd-input"
            type="password"
            minLength={6}
            required
            autoComplete={modo === "criar" ? "new-password" : "current-password"}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
        </div>
      )}
      <button type="submit" className="cmd-submit-btn" disabled={enviando}>
        {BOTOES[modo]}
      </button>
      <p className="cmd-auth-switch">
        {modo === "entrar" && (
          <>
            <button type="button" className="cmd-link-btn" onClick={() => trocar("esqueci")}>
              Esqueci minha senha
            </button>
            <br />
            Ainda não tem conta?{" "}
            <button type="button" className="cmd-link-btn" onClick={() => trocar("criar")}>
              Criar conta
            </button>
          </>
        )}
        {modo === "criar" && (
          <>
            Já tem conta?{" "}
            <button type="button" className="cmd-link-btn" onClick={() => trocar("entrar")}>
              Entrar
            </button>
          </>
        )}
        {modo === "esqueci" && (
          <button type="button" className="cmd-link-btn" onClick={() => trocar("entrar")}>
            Voltar para entrar
          </button>
        )}
      </p>
    </form>
  );
}
