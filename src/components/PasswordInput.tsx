import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type Props = {
  id: string;
  value: string;
  onChange: (valor: string) => void;
  autoComplete: "current-password" | "new-password";
};

export default function PasswordInput({ id, value, onChange, autoComplete }: Props) {
  const [visivel, setVisivel] = useState(false);

  return (
    <div className="cmd-password">
      <input
        id={id}
        className="cmd-input"
        type={visivel ? "text" : "password"}
        minLength={6}
        required
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        className="cmd-eye-btn"
        onClick={() => setVisivel(!visivel)}
        aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
        aria-pressed={visivel}
      >
        {visivel ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}