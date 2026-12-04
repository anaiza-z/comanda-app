import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { fakeSupabase } from "./fakeSupabase";

// Nenhum teste fala com o Supabase de verdade: o cliente é trocado pelo banco em memória.
vi.mock("../../src/lib/supabaseClient", () => ({ supabase: fakeSupabase }));

// o jsdom não tem ResizeObserver, que o recharts usa
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
);

// margem para máquinas mais lentas e para a execução com cobertura (que deixa tudo mais devagar)
configure({ asyncUtilTimeout: 5000 });

beforeEach(() => fakeSupabase.reset());
afterEach(() => cleanup());
