import { Star } from "lucide-react";

const ESTRELAS = [1, 2, 3, 4, 5];
const MOSTARDA = "#E3A23C";
const CINZA = "#9B8F7F";

function Estrela({ size, cheia }: { size: number; cheia: boolean }) {
  return (
    <Star
      size={size}
      fill={cheia ? MOSTARDA : "none"}
      stroke={cheia ? MOSTARDA : CINZA}
      strokeWidth={1.5}
    />
  );
}

export function StarsDisplay({ nota, size = 16 }: { nota: number; size?: number }) {
  return (
    <span className="cmd-stars-display" role="img" aria-label={`Nota ${nota} de 5`}>
      {ESTRELAS.map((i) => (
        <Estrela key={i} size={size} cheia={i <= nota} />
      ))}
    </span>
  );
}

export function StarsSelect({
  value,
  onChange,
}: {
  value: number;
  onChange: (nota: number) => void;
}) {
  return (
    <span className="cmd-stars-select">
      {ESTRELAS.map((i) => (
        <button
          type="button"
          key={i}
          className="cmd-star-btn"
          onClick={() => onChange(i)}
          aria-label={`${i} estrela${i > 1 ? "s" : ""}`}
          aria-pressed={i === value}
        >
          <Estrela size={26} cheia={i <= value} />
        </button>
      ))}
    </span>
  );
}
