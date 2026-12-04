import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type MostrarToast = (mensagem: string) => void;

const ToastContext = createContext<MostrarToast>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(""), 2200);
    return () => clearTimeout(t);
  }, [msg]);

  return (
    <ToastContext.Provider value={setMsg}>
      {children}
      {msg && (
        <div className="cmd-toast" role="status">
          {msg}
        </div>
      )}
    </ToastContext.Provider>
  );
}
