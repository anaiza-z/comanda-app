import { describe, expect, it } from "vitest";
import { categoriaInfo, CATEGORIAS } from "../../src/constants/categories";

describe("categoriaInfo", () => {
  it("devolve as cores da categoria conhecida", () => {
    expect(categoriaInfo("Pizza").cor).toBe("#B33A2E");
  });

  it("usa a categoria Outros como padrão para nomes desconhecidos", () => {
    expect(categoriaInfo("Sushi")).toEqual(CATEGORIAS[CATEGORIAS.length - 1]);
  });
});
