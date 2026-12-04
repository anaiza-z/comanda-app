-- Validações no banco (valem mesmo se alguém chamar a API sem passar pelo site).
-- Pode ser rodada a qualquer momento depois da 0002.

alter table places
  add constraint places_nome_tamanho check (char_length(btrim(nome)) between 1 and 80);

-- mesmo usuário não repete o mesmo nome na mesma categoria
create unique index if not exists places_user_nome_categoria_uniq
  on places (user_id, lower(btrim(nome)), categoria);
