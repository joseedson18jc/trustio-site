-- 09/12/2026: versão aplicada direto no banco (painel ou CLI), fora do repositório.
-- O nome registrado em supabase_migrations.schema_migrations é teste_4_perguntas_para_sempre.
-- O SQL original não está no git. Este arquivo existe para o histórico local ter a mesma
-- versão que a produção: sem ele, o check Supabase Preview falha com
-- "Remote migration versions not found in local migrations directory."
--
-- Em produção a versão já está aplicada, então o db push não executa este arquivo.
-- O mesmo select 1 é o que o workflow de deploy cria no runner quando a versão só existe no banco.
select 1;
