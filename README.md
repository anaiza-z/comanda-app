# Comanda — avaliação de lugares

Site para avaliar lugares onde você já comeu (nome, categoria e nota de 1 a 5) com dashboard.
Cada pessoa cria a própria conta e vê só a própria lista.

Stack: React + TypeScript + Vite, React Router, TanStack Query e Supabase (Postgres + Auth).

## Rodar

1. No [Supabase](https://supabase.com), crie um projeto e rode no **SQL Editor**, em ordem, os arquivos de `supabase/migrations/` (`0001` a `0004`).
2. Em **Authentication → URL Configuration → Redirect URLs**, adicione `http://localhost:5173/redefinir-senha` (usado no "esqueci minha senha").
3. Crie o arquivo `.env` na raiz do projeto com a URL e a **Publishable key** (nunca a Secret key):

   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_...
   ```

4. Instale e rode (reinicie o `npm run dev` sempre que mudar o `.env`):

   ```bash
   npm install
   npm run dev
   ```

## Testes

```bash
npm test                  # todos
npm run test:unit         # tests/unit — funções e componentes isolados
npm run test:integration  # tests/integration — app inteiro com Supabase simulado
```

`tests/helpers/fakeSupabase.ts` simula o Auth e a tabela `places` em memória, então nenhum teste usa o Supabase de verdade.