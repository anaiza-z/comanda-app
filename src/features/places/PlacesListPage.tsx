import { useMemo, useState } from "react";
import { Check, Pencil, Search, Trash2, X } from "lucide-react";
import CategoriaBadge from "../../components/CategoriaBadge";
import { StarsDisplay, StarsSelect } from "../../components/Stars";
import { NOMES_CATEGORIAS } from "../../constants/categories";
import type { Place } from "../../types";
import { usePlacesQuery, useRemovePlace, useUpdateNota } from "./usePlaces";

type Ordem = "nota-desc" | "nota-asc" | "nome" | "categoria";

const ORDENACOES: Record<Ordem, [(a: Place, b: Place) => number, string]> = {
  "nota-desc": [(a, b) => b.nota - a.nota, "Nota: maior para menor"],
  "nota-asc": [(a, b) => a.nota - b.nota, "Nota: menor para maior"],
  nome: [(a, b) => a.nome.localeCompare(b.nome), "Nome (A-Z)"],
  categoria: [(a, b) => a.categoria.localeCompare(b.categoria), "Categoria"],
};

type RowProps = {
  place: Place;
  onSave: (id: string, nota: number) => void;
  onRemove: (id: string) => void;
};

function PlaceRow({ place, onSave, onRemove }: RowProps) {
  const [modo, setModo] = useState<"ver" | "editar" | "excluir">("ver");
  const [nota, setNota] = useState(place.nota);

  const editar = () => {
    setNota(place.nota);
    setModo("editar");
  };
  const salvar = () => {
    onSave(place.id, nota);
    setModo("ver");
  };

  return (
    <div className="cmd-list-item">
      <div className="cmd-list-left">
        <span className="cmd-list-name">{place.nome}</span>
        <CategoriaBadge categoria={place.categoria} />
        {modo === "editar" ? (
          <StarsSelect value={nota} onChange={setNota} />
        ) : (
          <StarsDisplay nota={place.nota} />
        )}
      </div>
      <div className="cmd-list-actions">
        {modo === "editar" && (
          <>
            <button className="cmd-icon-btn" onClick={salvar} aria-label="Salvar">
              <Check size={18} />
            </button>
            <button className="cmd-icon-btn" onClick={() => setModo("ver")} aria-label="Cancelar">
              <X size={18} />
            </button>
          </>
        )}
        {modo === "excluir" && (
          <>
            <button className="cmd-confirm-btn cmd-confirm-yes" onClick={() => onRemove(place.id)}>
              Excluir
            </button>
            <button className="cmd-confirm-btn cmd-confirm-no" onClick={() => setModo("ver")}>
              Cancelar
            </button>
          </>
        )}
        {modo === "ver" && (
          <>
            <button className="cmd-icon-btn" onClick={editar} aria-label="Editar">
              <Pencil size={16} />
            </button>
            <button
              className="cmd-icon-btn danger"
              onClick={() => setModo("excluir")}
              aria-label="Excluir"
            >
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function PlacesListPage() {
  const { data: places = [] } = usePlacesQuery();
  const updateNota = useUpdateNota();
  const removePlace = useRemovePlace();
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("Todas");
  const [ordem, setOrdem] = useState<Ordem>("nota-desc");

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return places
      .filter(
        (p) =>
          (categoria === "Todas" || p.categoria === categoria) &&
          p.nome.toLowerCase().includes(termo)
      )
      .sort(ORDENACOES[ordem][0]);
  }, [places, busca, categoria, ordem]);

  return (
    <>
      <div className="cmd-toolbar">
        <div className="cmd-search-wrap">
          <Search size={16} />
          <input
            className="cmd-input"
            type="text"
            placeholder="Buscar por nome..."
            aria-label="Buscar por nome"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <select
          className="cmd-select"
          aria-label="Filtrar por categoria"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
          <option value="Todas">Todas as categorias</option>
          {NOMES_CATEGORIAS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          className="cmd-select"
          aria-label="Ordenar por"
          value={ordem}
          onChange={(e) => setOrdem(e.target.value as Ordem)}
        >
          {Object.entries(ORDENACOES).map(([chave, [, rotulo]]) => (
            <option key={chave} value={chave}>
              {rotulo}
            </option>
          ))}
        </select>
      </div>
      {lista.length === 0 ? (
        <div className="cmd-empty">Nenhum local encontrado.</div>
      ) : (
        lista.map((p) => (
          <PlaceRow
            key={p.id}
            place={p}
            onSave={(id, nota) => updateNota.mutate({ id, nota })}
            onRemove={(id) => removePlace.mutate(id)}
          />
        ))
      )}
    </>
  );
}
