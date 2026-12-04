// 23505 = violação de índice único (mesmo nome + categoria para o mesmo usuário)
export function mensagemDeErro(e: unknown, padrao: string): string {
  const code = typeof e === "object" && e !== null ? (e as { code?: string }).code : undefined;
  return code === "23505" ? "Você já avaliou esse local nessa categoria." : padrao;
}
