-- O usuário do banco que o site usa. Só chama as funções web_, e cada uma confere a sessão de quem está usando.
-- Rode uma vez no SQL Editor do Supabase, depois de tabelas.sql, trocando a senha abaixo por uma sua, só com letras e números.
-- Não salve este arquivo com a senha dentro.

create role genealogia_site login noinherit password 'TROQUE-POR-UMA-SENHA-LONGA';
grant usage on schema genealogia to genealogia_site;
do $$
declare f regprocedure;
begin
  for f in select p.oid from pg_proc p where p.pronamespace = 'genealogia'::regnamespace and p.proname like 'web\_%' loop
    execute format('grant execute on function %s to genealogia_site', f);
  end loop;
end $$;

-- O resultado é o fim do endereço para criar a sua conta. Cole depois do endereço do site. Vale 7 dias e uma vez só.
-- Esqueceu a senha? Rode só esta linha de novo: aí o link serve para trocar.
select genealogia.link_do_dono();
