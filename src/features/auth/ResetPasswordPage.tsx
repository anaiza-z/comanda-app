import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

// O link do e-mail abre esta página já com uma sessão temporária de recuperação.
export default function ResetPasswordPage() {
  const { user, loading, updatePassword } = useAuth();
  const navigate = useNavigate();
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (loading) return <div className="cmd-loading">Carregando...</div>;

  if (!user) {
    return (
      <div className="cmd-form-card">
        <div className="cmd-msg error" role="alert">
          Este link é inválido ou expirou.
        </div>
        <p className="cmd-auth-switch">
          <Link to="/entrar" className="cmd-link-btn">
            Pedir um novo link
          </Link>
        </p>
      </div>
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    const { error } = await updatePassword(senha);
    setEnviando(false);
    if (error) return setErro("Não foi possível salvar. Tente uma senha diferente da anterior.");
    navigate("/", { replace: true });
  }

  return (
    <form className="cmd-form-card" onSubmit={onSubmit}>
      <h2 className="cmd-auth-title">Nova senha</h2>
      {erro && (
        <div className="cmd-msg error" role="alert">
          {erro}
        </div>
      )}
      <div className="cmd-field">
        <label htmlFor="nova-senha">Nova senha</label>
        <input
          id="nova-senha"
          className="cmd-input"
          type="password"
          minLength={6}
          required
          autoComplete="new-password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
      </div>
      <button type="submit" className="cmd-submit-btn" disabled={enviando}>
        Salvar senha
      </button>
    </form>
  );
}
