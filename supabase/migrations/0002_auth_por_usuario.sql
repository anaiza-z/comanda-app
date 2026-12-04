-- Cada local passa a ter um dono (usuário do Supabase Auth).
-- Rode no SQL Editor depois da 0001.

alter table places
  add column if not exists user_id uuid references auth.users (id) on delete cascade default auth.uid();

-- projetos novos do Supabase não liberam a tabela para a Data API sozinhos:
-- sem o GRANT o login funciona, mas a consulta falha com erro 42501 (permission denied)
grant select, insert, update, delete on public.places to authenticated;

-- remove a policy aberta da 0001: antes, qualquer pessoa com a chave anon lia e apagava tudo
drop policy if exists "allow all on places" on places;

create policy "places_select_own" on places for select to authenticated
  using (auth.uid() = user_id);

create policy "places_insert_own" on places for insert to authenticated
  with check (auth.uid() = user_id);

create policy "places_update_own" on places for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "places_delete_own" on places for delete to authenticated
  using (auth.uid() = user_id);

create index if not exists places_user_created_idx on places (user_id, created_at desc);
