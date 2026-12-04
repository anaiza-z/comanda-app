import { supabase } from "../../lib/supabaseClient";
import type { NewPlace, Place } from "../../types";

const COLUNAS = "id, nome, categoria, nota";

// user_id é preenchido pelo banco (default auth.uid()) e as policies de RLS
// garantem que cada usuário só enxerga e altera as próprias linhas.
function unwrap<T>({ data, error }: { data: T; error: unknown }): T {
  if (error) throw error;
  return data;
}

export const placesApi = {
  async list(): Promise<Place[]> {
    const res = await supabase
      .from("places")
      .select(COLUNAS)
      .order("created_at", { ascending: false });
    return unwrap(res) as Place[];
  },
  async add(place: NewPlace): Promise<Place> {
    const res = await supabase.from("places").insert(place).select(COLUNAS).single();
    return unwrap(res) as Place;
  },
  async updateNota(id: string, nota: number): Promise<void> {
    unwrap(await supabase.from("places").update({ nota }).eq("id", id));
  },
  async remove(id: string): Promise<void> {
    unwrap(await supabase.from("places").delete().eq("id", id));
  },
};
