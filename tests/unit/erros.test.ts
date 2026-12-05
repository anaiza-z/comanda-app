import { describe, expect, it } from "vitest";
import { mensagemDeErro } from "../../src/features/places/erros";

describe("mensagemDeErro", () => {
  it("explica o erro de duplicidade (código 23505)", () => {
    expect(mensagemDeErro({ code: "23505" }, "padrão")).toBe(
      "Você já avaliou esse local nessa categoria."
    );
  });
});