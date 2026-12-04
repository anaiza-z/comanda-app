type Props = {
  active?: boolean;
  payload?: { name?: string; value?: number }[];
  label?: string;
};

export default function ChartTooltip({ active, payload, label }: Props) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="cmd-tooltip">
      <strong>{label}</strong>
      <div>{name === "media" ? `Média: ${value}★` : `${value} local(is)`}</div>
    </div>
  );
}
