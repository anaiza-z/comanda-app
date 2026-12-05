import { describe, expect, it } from "vitest";
import { categoriaInfo, CATEGORIAS } from "../../src/constants/categories";

describe("categoriaInfo", () => {

  it("usa a categoria Outros como padrão para nomes desconhecidos", () => {
    expect(categoriaInfo("Sushi")).toEqual(CATEGORIAS[CATEGORIAS.length - 1]);
  });
});