-- Pacote Cybersecurity Max (10/12/2026): o GLM 5.3 Cybersecurity Max no chat, que custa ~9x o modelo padrão,
-- vira um produto pago à parte ("glm"), sempre vendido junto do chat (produtos = {chat, glm}).
-- A função de chat libera o GLM a quem tem uma compra com "glm" em vigor (parceiro.ts, pacotePermiteGlm).
alter table public.stripe_planos drop constraint if exists stripe_planos_produtos_check;
alter table public.stripe_planos add constraint stripe_planos_produtos_check
  check (cardinality(produtos) between 1 and 3 and produtos <@ array['chat', 'agentio', 'glm']::text[]);

-- Links de pagamento do pacote (Stripe, modo real, criados em 10/12/2026). O tier também vai nos metadados do link.
insert into public.stripe_planos (payment_link, tier, nome, produtos, dias) values
  ('plink_1UlJW8EJikqpWGBR7cIHJc4i', 'cyber-passe',  'Cybersecurity Max · 7 dias', array['chat','glm'], 7),
  ('plink_1UlJW9EJikqpWGBRyD60n4i6', 'cyber-mensal', 'Cybersecurity Max · mensal', array['chat','glm'], null),
  ('plink_1UlJWAEJikqpWGBRp2aYQzLA', 'cyber-anual',  'Cybersecurity Max · anual',  array['chat','glm'], null)
on conflict (payment_link) do update
  set tier = excluded.tier, nome = excluded.nome, produtos = excluded.produtos, dias = excluded.dias;
