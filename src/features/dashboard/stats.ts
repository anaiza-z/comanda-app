import { NOMES_CATEGORIAS } from "../../constants/categories";
import type { Place } from "../../types";

export type ResumoCategoria = { categoria: string; count: number; media: number };

export type Stats = {
  total: number;
  mediaGeral: number;
  categoriaFavorita: ResumoCategoria;
  frequencia: ResumoCategoria[];
  mediaPorCategoria: ResumoCategoria[];
  melhores: Place[];
  piores: Place[];
  distribuicao: { nota: string; count: number }[];
};

const media = (lista: Place[]) =>
  lista.length ? lista.reduce((soma, p) => soma + p.nota, 0) / lista.length : 0;

export function calcStats(places: Place[]): Stats | null {
  if (places.length === 0) return null;

  const porCategoria: ResumoCategoria[] = NOMES_CATEGORIAS.map((categoria) => {
    const grupo = places.filter((p) => p.categoria === categoria);
    return { categoria, count: grupo.length, media: Number(media(grupo).toFixed(1)) };
  }).filter((c) => c.count > 0);

  const frequencia = [...porCategoria].sort((a, b) => b.count - a.count);
  const porNota = [...places].sort((a, b) => b.nota - a.nota);

  return {
    total: places.length,
    mediaGeral: media(places),
    categoriaFavorita: frequencia[0],
    frequencia,
    mediaPorCategoria: [...porCategoria].sort((a, b) => b.media - a.media),
    melhores: porNota.slice(0, 5),
    piores: [...porNota].reverse().slice(0, 5),
    distribuicao: [1, 2, 3, 4, 5].map((n) => ({
      nota: `${n}★`,
      count: places.filter((p) => p.nota === n).length,
    })),
  };
}
