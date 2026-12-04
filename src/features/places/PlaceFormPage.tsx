import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { StarsSelect } from "../../components/Stars";
import { NOMES_CATEGORIAS } from "../../constants/categories";
import { useAddPlace } from "./usePlaces";

export default function PlaceFormPage() {
  const add = useAddPlace();
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState(NOMES_CATEGORIAS[0]);
  const [nota, setNota] = useState(0);

  function limpar() {
    setNome("");
    setNota(0);
    setCategoria(NOMES_CATEGORIAS[0]);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    add.mutate({ nome: nome.trim(), categoria, nota }, { onSuccess: limpar });
  }

  return (
    <form className="cmd-form-card" onSubmit={onSubmit}>
      <div className="cmd-field">
        <label htmlFor="nome-input">Nome do local</label>
        <input
          id="nome-input"
          className="cmd-input"
          type="text"
          required
          maxLength={80}
          placeholder="Ex: Espeto da boa"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
      </div>
      <div className="cmd-field">
        <label htmlFor="categoria-input">Categoria</label>
        <select
          id="categoria-input"
          className="cmd-select"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
          {NOMES_CATEGORIAS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="cmd-field">
        <span className="cmd-label" id="nota-label">
          Nota
        </span>
        <div role="group" aria-labelledby="nota-label">
          <StarsSelect value={nota} onChange={setNota} />
        </div>
      </div>
      <button
        type="submit"
        className="cmd-submit-btn"
        disabled={!nome.trim() || nota === 0 || add.isPending}
      >
        <Plus size={16} /> Adicionar local
      </button>
    </form>
  );
}
