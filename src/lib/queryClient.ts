import { QueryClient } from "@tanstack/react-query";

// Mesma configuração no app e nos testes (o staleTime influencia o comportamento do cache).
export const createQueryClient = ({ retry = 1 }: { retry?: number | false } = {}) =>
  new QueryClient({
    defaultOptions: { queries: { retry, staleTime: 60_000, refetchOnWindowFocus: false } },
  });
