import { useMemo } from "react";
import { Star } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import CategoriaBadge from "../../components/CategoriaBadge";
import { StarsDisplay } from "../../components/Stars";
import { categoriaInfo } from "../../constants/categories";
import type { Place } from "../../types";
import { usePlacesQuery } from "../places/usePlaces";
import ChartTooltip from "./ChartTooltip";
import { calcStats, type ResumoCategoria } from "./stats";

const MARGEM = { left: 8, right: 16, top: 4, bottom: 4 };
const TICK = { fill: "#6b5c4c", fontSize: 11 };
const TICK_ESCURO = { fill: "#2B1F18", fontSize: 12 };
const CURSOR = { fill: "rgba(0,0,0,0.06)" };

type GraficoProps = {
  titulo: string;
  dados: ResumoCategoria[];
  chave: "count" | "media";
  dominio?: [number, number];
};

function GraficoCategorias({ titulo, dados, chave, dominio }: GraficoProps) {
  return (
    <div className="cmd-chart-card">
      <div className="cmd-chart-title">{titulo}</div>
      <ResponsiveContainer width="100%" height={Math.max(180, dados.length * 38)}>
        <BarChart data={dados} layout="vertical" margin={MARGEM}>
          <CartesianGrid strokeDasharray="3 3" stroke="#d8c9ab" horizontal={false} />
          <XAxis type="number" domain={dominio} allowDecimals={false} tick={TICK} />
          <YAxis type="category" dataKey="categoria" width={100} tick={TICK_ESCURO} />
          <Tooltip content={<ChartTooltip />} cursor={CURSOR} />
          <Bar dataKey={chave} name={chave} radius={[0, 4, 4, 0]}>
            {dados.map((d) => (
              <Cell key={d.categoria} fill={categoriaInfo(d.categoria).cor} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function Ranking({ titulo, itens }: { titulo: string; itens: Place[] }) {
  return (
    <div>
      <div className="cmd-section-label">{titulo}</div>
      <div className="cmd-ticket-list">
        {itens.map((p, i) => (
          <div className="cmd-ticket" key={p.id}>
            <div className="cmd-ticket-left">
              <span className="cmd-ticket-rank">{i + 1}º</span>
              <span className="cmd-ticket-name">{p.nome}</span>
              <CategoriaBadge categoria={p.categoria} />
            </div>
            <StarsDisplay nota={p.nota} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Campeao({ place }: { place: Place }) {
  return (
    <div className="cmd-champion">
      <div className="cmd-stamp-wrap">
        <svg width="96" height="96" viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <filter id="roughStamp">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.045"
                numOctaves="2"
                seed="7"
                result="noise"
              />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" />
            </filter>
          </defs>
          <g filter="url(#roughStamp)">
            <circle cx="60" cy="60" r="50" fill="none" stroke="#B33A2E" strokeWidth="4" />
            <circle cx="60" cy="60" r="41" fill="none" stroke="#B33A2E" strokeWidth="2" />
          </g>
          <text x="60" y="52" textAnchor="middle" fontFamily="Anton" fontSize="12" fill="#B33A2E">
            CAMPEÃO
          </text>
          <text x="60" y="78" textAnchor="middle" fontFamily="Anton" fontSize="24" fill="#B33A2E">
            {place.nota}★
          </text>
        </svg>
      </div>
      <div className="cmd-champion-info">
        <div className="cmd-champion-eyebrow">Melhor avaliado da comanda</div>
        <div className="cmd-champion-name">{place.nome}</div>
        <CategoriaBadge categoria={place.categoria} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: places = [] } = usePlacesQuery();
  const stats = useMemo(() => calcStats(places), [places]);

  if (!stats) {
    return (
      <div className="cmd-empty">
        Você ainda não avaliou nenhum local. Comece pela aba &quot;Adicionar local&quot;.
      </div>
    );
  }

  const { total, mediaGeral, categoriaFavorita, frequencia, mediaPorCategoria } = stats;

  return (
    <>
      <div className="cmd-stat-grid">
        <div className="cmd-stat-card">
          <div className="cmd-stat-label">Locais avaliados</div>
          <div className="cmd-stat-value">{total}</div>
        </div>
        <div className="cmd-stat-card">
          <div className="cmd-stat-label">Nota média geral</div>
          <div className="cmd-stat-value">
            {mediaGeral.toFixed(1)} <Star size={20} fill="#E3A23C" stroke="#E3A23C" />
          </div>
        </div>
        <div className="cmd-stat-card">
          <div className="cmd-stat-label">Categoria favorita</div>
          <div className="cmd-stat-value" style={{ fontSize: 18 }}>
            {categoriaFavorita.categoria} ({categoriaFavorita.count})
          </div>
        </div>
      </div>

      <Campeao place={stats.melhores[0]} />

      <div className="cmd-grid-2">
        <GraficoCategorias titulo="Categorias mais frequentadas" dados={frequencia} chave="count" />
        <GraficoCategorias
          titulo="Nota média por categoria"
          dados={mediaPorCategoria}
          chave="media"
          dominio={[0, 5]}
        />
      </div>

      <div className="cmd-grid-2">
        <Ranking titulo="Top 5 melhores avaliados" itens={stats.melhores} />
        <Ranking titulo="Piores avaliados" itens={stats.piores} />
      </div>

      <div className="cmd-chart-card">
        <div className="cmd-chart-title">Distribuição das notas</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={stats.distribuicao} margin={MARGEM}>
            <CartesianGrid strokeDasharray="3 3" stroke="#d8c9ab" vertical={false} />
            <XAxis dataKey="nota" tick={TICK_ESCURO} />
            <YAxis allowDecimals={false} tick={TICK} />
            <Tooltip content={<ChartTooltip />} cursor={CURSOR} />
            <Bar dataKey="count" name="count" fill="#B33A2E" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
