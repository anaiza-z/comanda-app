-- Rode este script uma vez no SQL Editor do seu projeto Supabase
-- (https://app.supabase.com -> seu projeto -> SQL Editor -> New query)

create table if not exists places (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  categoria text not null,
  nota int not null check (nota >= 1 and nota <= 5),
  created_at timestamptz not null default now()
);

-- Row Level Security: sem isso, por padrão o Supabase já bloqueia tudo.
-- Como este é um app pessoal sem login, liberamos leitura/escrita para
-- quem tiver a URL + chave anon do projeto (ela não deve ser divulgada
-- publicamente, mas não precisa ser tratada como segredo de produção).
alter table places enable row level security;

create policy "allow all on places"
  on places
  for all
  using (true)
  with check (true);