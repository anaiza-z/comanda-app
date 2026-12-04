export type Place = {
  id: string;
  nome: string;
  categoria: string;
  nota: number;
};

export type NewPlace = Omit<Place, "id">;
