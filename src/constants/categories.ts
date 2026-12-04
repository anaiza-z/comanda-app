export type Categoria = { nome: string; cor: string; fundo: string };

export const CATEGORIAS: Categoria[] = [
  { nome: "Hamburguer", cor: "#E3A23C", fundo: "#F6DFB8" },
  { nome: "Açaí/Sorvete", cor: "#6B4472", fundo: "#DCC9E0" },
  { nome: "Pastel", cor: "#C97A2B", fundo: "#F0D0AC" },
  { nome: "Pizza", cor: "#B33A2E", fundo: "#EFCAC5" },
  { nome: "Churrasco", cor: "#7A4B2E", fundo: "#E0CBBB" },
  { nome: "Restaurante", cor: "#5C7A4E", fundo: "#D3DECA" },
  { nome: "Outros", cor: "#7A7266", fundo: "#DCD8D0" },
];

export const NOMES_CATEGORIAS = CATEGORIAS.map((c) => c.nome);

const PADRAO = CATEGORIAS[CATEGORIAS.length - 1];
export const categoriaInfo = (nome: string): Categoria =>
  CATEGORIAS.find((c) => c.nome === nome) ?? PADRAO;
