import type { CSSProperties } from "react";
import { categoriaInfo } from "../constants/categories";

export default function CategoriaBadge({ categoria }: { categoria: string }) {
  const { cor, fundo } = categoriaInfo(categoria);
  const estilo = { "--badge-color": cor, "--badge-bg": fundo } as CSSProperties;
  return (
    <span className="cmd-badge" style={estilo}>
      {categoria}
    </span>
  );
}
