import { describe, expect, it } from "vitest";
import type { Place } from "../../src/types";
import { calcStats } from "../../src/features/dashboard/stats";

const lugar = (id: string, categoria: string, nota: number): Place => ({
  id,
  nome: `Lugar ${id}`,
  categoria,
  nota,
});

const places = [
  lugar("1", "Pizza", 5),
  lugar("2", "Pizza", 3),
  lugar("3", "Pastel", 4),
  lugar("4", "Hamburguer", 1),
];

describe("calcStats", () => {
  it("devolve null quando não há locais", () => {
    expect(calcStats([])).toBeNull();
  });

  it("calcula total e média geral", () => {
    const s = calcStats(places)!;
    expect(s.total).toBe(4);
    expect(s.mediaGeral).toBeCloseTo(3.25);
  });

  it("escolhe a categoria mais frequente como favorita", () => {
    expect(calcStats(places)!.categoriaFavorita).toMatchObject({ categoria: "Pizza", count: 2 });
  });

  it("calcula a média por categoria", () => {
    const pizza = calcStats(places)!.mediaPorCategoria.find((c) => c.categoria === "Pizza");
    expect(pizza?.media).toBe(4);
  });

  it("ordena melhores (maior nota primeiro) e piores (menor nota primeiro)", () => {
    const s = calcStats(places)!;
    expect(s.melhores.map((p) => p.nota)).toEqual([5, 4, 3, 1]);
    expect(s.piores.map((p) => p.nota)).toEqual([1, 3, 4, 5]);
  });

  it("limita os rankings a 5 itens", () => {
    const muitos = Array.from({ length: 8 }, (_, i) => lugar(String(i), "Outros", (i % 5) + 1));
    const s = calcStats(muitos)!;
    expect(s.melhores).toHaveLength(5);
    expect(s.piores).toHaveLength(5);
  });

  it("conta a distribuição de 1 a 5 estrelas", () => {
    expect(calcStats(places)!.distribuicao).toEqual([
      { nota: "1★", count: 1 },
      { nota: "2★", count: 0 },
      { nota: "3★", count: 1 },
      { nota: "4★", count: 1 },
      { nota: "5★", count: 1 },
    ]);
  });

  it("ignora categorias sem locais nos gráficos", () => {
    expect(
      calcStats(places)!
        .frequencia.map((c) => c.categoria)
        .sort()
    ).toEqual(["Hamburguer", "Pastel", "Pizza"]);
  });
});
