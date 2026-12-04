import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.warn("Supabase não configurado: crie o arquivo .env a partir do .env.example.");
}

export const supabase = createClient(url || "http://localhost", anonKey || "anon");
