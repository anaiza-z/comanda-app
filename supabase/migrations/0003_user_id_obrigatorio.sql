-- Rode SÓ depois de dar um dono às linhas antigas (veja seed.sql / README).
-- Falha se ainda existir linha sem user_id, o que protege contra dados órfãos.
alter table places alter column user_id set not null;
