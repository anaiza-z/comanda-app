import { render } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import App from "../../src/App";
import { AuthProvider } from "../../src/features/auth/AuthContext";
import { createQueryClient } from "../../src/lib/queryClient";

/** Renderiza o app completo (rotas + auth + cache) numa rota inicial. */
export function renderApp(rota = "/") {
  const queryClient = createQueryClient({ retry: false });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter
        initialEntries={[rota]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
}
