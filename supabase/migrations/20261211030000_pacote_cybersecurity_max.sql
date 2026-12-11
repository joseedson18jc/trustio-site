-- Pacote Cybersecurity Max (10/12/2026): o GLM 5.3 Cybersecurity Max no chat, que custa ~9x o modelo padrão,
-- vira um produto pago à parte ("glm"), sempre vendido junto do chat (produtos = {chat, glm}).
-- A função de chat libera o GLM a quem tem uma compra com "glm" em vigor (parceiro.ts, pacotePermiteGlm).
alter table public.stripe_planos drop constraint if exists stripe_planos_produtos_check;
alter table public.stripe_planos add constraint stripe_planos_produtos_check
  check (cardinality(produtos) between 1 and 3 and produtos <@ array['chat', 'agentio', 'glm']::text[]);
