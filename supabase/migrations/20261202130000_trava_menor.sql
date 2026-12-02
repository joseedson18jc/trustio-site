-- 02/12/2026: trava de menor de idade no chat. A função chat marca a conta quando ela declara, em
-- primeira pessoa, ter menos de 18 anos ou estar no ensino fundamental/médio; a partir daí todo pedido
-- leva um bloqueio de conteúdo adulto (supabase/functions/chat/menor.ts). Aplicado em produção em 02/12.
alter table public.crm_leads add column if not exists menor_declarado_em timestamptz;
comment on column public.crm_leads.menor_declarado_em is 'Quando a conta declarou, no chat, ter menos de 18 anos (trava de conteúdo adulto; só a equipe limpa).';
