-- Kimi K3.1 Pro Abliterated (15/12/2026): cota própria, separada das perguntas do plano.
-- Cada conta tem 50 perguntas por dia (meia-noite em America/Sao_Paulo). Acabou o dia,
-- usa o saldo de pacotes (50 perguntas por compra, não expira). Sem os dois, reservar_kimi
-- devolve error = kimi_limit. A função de chat recusa o pedido; não cai no modelo padrão.
-- Quem está sem acesso ao chat (revogado, teste vencido ou as 4 perguntas do teste gastas)
-- também não usa o Kimi. Uma pergunta no Kimi não incrementa mensagens_usadas.

create table if not exists public.kimi_cotas (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dia date not null,
  usados_hoje integer not null default 0 check (usados_hoje >= 0),
  saldo_pacote integer not null default 0 check (saldo_pacote >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.kimi_compras (
  stripe_session_id text primary key,
  stripe_event_id text,
  email text not null,
  user_id uuid references auth.users (id) on delete set null,
  quantidade integer not null check (quantidade > 0 and quantidade <= 500),
  -- O que desta compra ainda não foi usado. O reembolso só tira este resto, não o de outra compra.
  restante integer not null check (restante >= 0 and restante <= quantidade),
  payment_link text,
  price_id text,
  payment_intent text,
  estornado_em timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists kimi_compras_evento on public.kimi_compras (stripe_event_id)
  where stripe_event_id is not null;
create unique index if not exists kimi_compras_pagamento on public.kimi_compras (payment_intent)
  where payment_intent is not null;
create index if not exists kimi_compras_pendentes on public.kimi_compras (lower(email))
  where user_id is null and estornado_em is null;
create index if not exists kimi_compras_saldo on public.kimi_compras (user_id, created_at)
  where estornado_em is null and restante > 0;

-- Reembolso que chegou antes do checkout. O crédito da mesma cobrança não soma saldo.
create table if not exists public.kimi_reembolsos_antecipados (
  payment_intent text primary key,
  created_at timestamptz not null default now()
);
alter table public.kimi_reembolsos_antecipados enable row level security;

alter table public.kimi_cotas enable row level security;
alter table public.kimi_compras enable row level security;

drop policy if exists "a pessoa lê a própria cota do kimi" on public.kimi_cotas;
create policy "a pessoa lê a própria cota do kimi" on public.kimi_cotas
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "a pessoa lê as próprias compras do kimi" on public.kimi_compras;
create policy "a pessoa lê as próprias compras do kimi" on public.kimi_compras
  for select to authenticated using (user_id = auth.uid());

grant select on public.kimi_cotas to authenticated;
grant select on public.kimi_compras to authenticated;

-- Soma ao saldo as compras deste e-mail que chegaram antes da conta existir. Idempotente:
-- a linha fica com user_id e não entra de novo. Devolve quantas perguntas entraram agora.
create or replace function public.kimi_aplicar_pendentes(p_user_id uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_email text;
  v_qtd integer := 0;
begin
  select lower(email) into v_email from auth.users where id = p_user_id;
  if v_email is null then return 0; end if;
  with aplicadas as (
    update public.kimi_compras set user_id = p_user_id
     where user_id is null and estornado_em is null and lower(email) = v_email
    returning quantidade
  )
  select coalesce(sum(quantidade), 0) into v_qtd from aplicadas;
  if v_qtd > 0 then
    insert into public.kimi_cotas (user_id, dia, usados_hoje, saldo_pacote)
    values (p_user_id, (now() at time zone 'America/Sao_Paulo')::date, 0, v_qtd)
    on conflict (user_id) do update
      set saldo_pacote = public.kimi_cotas.saldo_pacote + excluded.saldo_pacote,
          updated_at = now();
  end if;
  return v_qtd;
end $$;

revoke all on function public.kimi_aplicar_pendentes(uuid) from public, anon, authenticated;
grant execute on function public.kimi_aplicar_pendentes(uuid) to service_role;

-- Lê o que ainda dá para perguntar, sem consumir. O dia de ontem não conta.
create or replace function public.kimi_situacao(p_user_id uuid, p_limite integer default 50)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_dia date := (now() at time zone 'America/Sao_Paulo')::date;
  v_limite integer := greatest(1, coalesce(p_limite, 50));
  c public.kimi_cotas;
  v_usados integer := 0;
  v_saldo integer := 0;
  v_diarios integer;
begin
  perform public.kimi_aplicar_pendentes(p_user_id);
  select * into c from public.kimi_cotas where user_id = p_user_id;
  if found then
    v_usados := case when c.dia = v_dia then c.usados_hoje else 0 end;
    v_saldo := c.saldo_pacote;
  end if;
  v_diarios := greatest(0, v_limite - v_usados);
  return jsonb_build_object(
    'ok', true,
    'dia', v_dia,
    'usados_hoje', v_usados,
    'restantes_diarios', v_diarios,
    'saldo_pacote', v_saldo,
    'restantes', v_diarios + v_saldo,
    'limite_diario', v_limite
  );
end $$;

revoke all on function public.kimi_situacao(uuid, integer) from public, anon, authenticated;
grant execute on function public.kimi_situacao(uuid, integer) to service_role;

-- Gasta uma pergunta: primeiro as do dia, depois o pacote. Trava a linha da conta.
create or replace function public.reservar_kimi(p_user_id uuid, p_limite integer default 50)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_limite integer := greatest(1, coalesce(p_limite, 50));
  v_limit_teste integer := public.free_message_limit();
  v_dias integer := public.free_trial_days();
  v_dia date := (now() at time zone 'America/Sao_Paulo')::date;
  v_lead public.crm_leads;
  v_email text;
  v_livre boolean;
  c public.kimi_cotas;
  v_fonte text;
  v_compra text;
  v_usados integer;
  v_diarios integer;
begin
  if not public.conta_acesso_permitido(p_user_id) then
    return jsonb_build_object('ok', false, 'error', 'acesso_revogado');
  end if;

  select * into v_lead from public.crm_leads where user_id = p_user_id for update;
  if not found then
    select email into v_email from auth.users where id = p_user_id;
    if v_email is null then
      return jsonb_build_object('ok', false, 'error', 'lead_inexistente');
    end if;
    insert into public.crm_leads (user_id, email, origem, status)
    values (p_user_id, v_email, 'app', 'email_confirmado')
    on conflict (lower(email)) do update set user_id = excluded.user_id
    returning * into v_lead;
  end if;

  if v_lead.acesso_modo in ('revogado','bloqueado','bloqueado_login')
    or (v_lead.status = 'cancelado' and v_lead.acesso_modo <> 'liberado')
    or (v_lead.acesso_inicio is not null and v_lead.acesso_inicio > now())
    or (v_lead.acesso_fim is not null and v_lead.acesso_fim <= now()) then
    return jsonb_build_object('ok', false, 'error', 'acesso_revogado');
  end if;

  v_livre := coalesce(v_lead.acesso_modo = 'liberado', false) or v_lead.status = 'assinante'
          or coalesce(v_lead.papel in ('admin', 'colaborador', 'cliente'), false)
          or coalesce(v_lead.pago_chat_ate > now(), false);

  -- "is not true": acesso_modo e papel nulos não podem virar livre por um NULL no OR.
  if v_livre is not true and v_limit_teste > 0 and v_lead.mensagens_usadas >= v_limit_teste then
    return jsonb_build_object('ok', false, 'error', 'trial_esgotado',
      'used', v_lead.mensagens_usadas, 'limit', v_limit_teste,
      'trial_ends_at', v_lead.teste_fim, 'trial_days', v_dias);
  end if;
  if v_livre is not true and v_lead.teste_fim is not null and v_lead.teste_fim <= now() then
    return jsonb_build_object('ok', false, 'error', 'trial_esgotado',
      'used', v_lead.mensagens_usadas, 'limit', v_limit_teste,
      'trial_ends_at', v_lead.teste_fim, 'trial_days', v_dias);
  end if;

  -- A primeira pergunta no Kimi abre a janela do teste, sem gastar uma das 4.
  if v_livre is not true and v_lead.teste_fim is null and v_dias > 0 then
    perform set_config('trustio.teste_rpc', 'on', true);
    update public.crm_leads
       set teste_fim = now() + make_interval(days => v_dias),
           status = case when status = 'assinante' then status else 'ativo' end
     where id = v_lead.id
    returning * into v_lead;
  end if;

  perform public.kimi_aplicar_pendentes(p_user_id);
  insert into public.kimi_cotas (user_id, dia, usados_hoje, saldo_pacote)
  values (p_user_id, v_dia, 0, 0)
  on conflict (user_id) do nothing;
  select * into c from public.kimi_cotas where user_id = p_user_id for update;
  if c.dia <> v_dia then
    c.usados_hoje := 0;
    c.dia := v_dia;
  end if;

  if c.usados_hoje < v_limite then
    c.usados_hoje := c.usados_hoje + 1;
    v_fonte := 'diario';
  elsif c.saldo_pacote > 0 then
    -- A mais antiga ainda com resto, para o reembolso de outra compra não levar estas perguntas.
    select stripe_session_id into v_compra from public.kimi_compras
     where user_id = p_user_id and estornado_em is null and restante > 0
     order by created_at, stripe_session_id
     for update
     limit 1;
    if v_compra is null then
      update public.kimi_cotas
         set dia = c.dia, usados_hoje = c.usados_hoje, saldo_pacote = 0, updated_at = now()
       where user_id = p_user_id;
      return jsonb_build_object(
        'ok', false, 'error', 'kimi_limit',
        'restantes', 0, 'restantes_diarios', 0, 'saldo_pacote', 0,
        'limite_diario', v_limite, 'usados_hoje', c.usados_hoje);
    end if;
    update public.kimi_compras set restante = restante - 1 where stripe_session_id = v_compra;
    c.saldo_pacote := c.saldo_pacote - 1;
    v_fonte := 'pacote';
  else
    update public.kimi_cotas
       set dia = c.dia, usados_hoje = c.usados_hoje, updated_at = now()
     where user_id = p_user_id;
    return jsonb_build_object(
      'ok', false, 'error', 'kimi_limit',
      'restantes', 0, 'restantes_diarios', 0, 'saldo_pacote', c.saldo_pacote,
      'limite_diario', v_limite, 'usados_hoje', c.usados_hoje);
  end if;

  update public.kimi_cotas
     set dia = c.dia, usados_hoje = c.usados_hoje, saldo_pacote = c.saldo_pacote, updated_at = now()
   where user_id = p_user_id;

  v_usados := c.usados_hoje;
  v_diarios := greatest(0, v_limite - v_usados);
  return jsonb_build_object(
    'ok', true,
    'lead_id', v_lead.id,
    'subscriber', v_livre,
    'fonte', v_fonte,
    'restantes_diarios', v_diarios,
    'saldo_pacote', c.saldo_pacote,
    'restantes', v_diarios + c.saldo_pacote,
    'limite_diario', v_limite,
    'trial_ends_at', case when v_livre then null else v_lead.teste_fim end,
    'trial_days', v_dias
  );
end $$;

revoke all on function public.reservar_kimi(uuid, integer) from public, anon, authenticated;
grant execute on function public.reservar_kimi(uuid, integer) to service_role;

-- O provedor falhou: a pergunta volta para o mesmo saldo de onde saiu.
create or replace function public.devolver_kimi(p_user_id uuid, p_fonte text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_dia date := (now() at time zone 'America/Sao_Paulo')::date;
  v_compra text;
begin
  if p_fonte = 'pacote' then
    -- Devolve à compra mais recente que ainda não está cheia (a última a ser gasta).
    select stripe_session_id into v_compra from public.kimi_compras
     where user_id = p_user_id and estornado_em is null and restante < quantidade
     order by created_at desc, stripe_session_id desc
     for update
     limit 1;
    if v_compra is not null then
      update public.kimi_compras set restante = restante + 1 where stripe_session_id = v_compra;
      update public.kimi_cotas set saldo_pacote = saldo_pacote + 1, updated_at = now()
       where user_id = p_user_id;
    end if;
  elsif p_fonte = 'diario' then
    update public.kimi_cotas
       set usados_hoje = greatest(0, usados_hoje - 1), updated_at = now()
     where user_id = p_user_id and dia = v_dia;
  end if;
end $$;

revoke all on function public.devolver_kimi(uuid, text) from public, anon, authenticated;
grant execute on function public.devolver_kimi(uuid, text) to service_role;

-- Webhook da Stripe: uma sessão credita uma vez. Sem conta ainda, fica pendente no e-mail.
create or replace function public.creditar_pacote_kimi(
  p_email text,
  p_evento text,
  p_sessao text,
  p_payment_link text default null,
  p_price_id text default null,
  p_payment_intent text default null,
  p_quantidade integer default 50
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(nullif(trim(coalesce(p_email, '')), ''));
  v_sessao text := nullif(trim(coalesce(p_sessao, '')), '');
  v_evento text := nullif(trim(coalesce(p_evento, '')), '');
  v_pi text := nullif(trim(coalesce(p_payment_intent, '')), '');
  v_qtd integer := coalesce(p_quantidade, 50);
  v_user uuid;
  v_saldo integer;
  v_ja_estornado boolean := false;
begin
  if v_sessao is null then return jsonb_build_object('ok', false, 'motivo', 'sem_sessao'); end if;
  if v_email is null or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+$' then
    return jsonb_build_object('ok', false, 'motivo', 'sem_email');
  end if;
  if v_qtd < 1 or v_qtd > 500 then
    return jsonb_build_object('ok', false, 'motivo', 'quantidade_invalida');
  end if;

  perform pg_advisory_xact_lock(hashtext('trustio.kimi.' || v_sessao));
  if v_pi is not null then
    perform pg_advisory_xact_lock(hashtext('trustio.kimi.pi.' || v_pi));
  end if;
  if exists (select 1 from public.kimi_compras where stripe_session_id = v_sessao)
     or (v_evento is not null and exists (select 1 from public.kimi_compras where stripe_event_id = v_evento)) then
    return jsonb_build_object('ok', true, 'creditado', false, 'motivo', 'repetido');
  end if;
  if v_pi is not null and exists (select 1 from public.kimi_reembolsos_antecipados where payment_intent = v_pi) then
    v_ja_estornado := true;
    delete from public.kimi_reembolsos_antecipados where payment_intent = v_pi;
  end if;

  select id into v_user from auth.users where lower(email) = v_email;
  if v_user is null then
    select user_id into v_user from public.crm_leads
     where lower(email) = v_email and user_id is not null
     limit 1;
  end if;

  insert into public.kimi_compras (stripe_session_id, stripe_event_id, email, user_id, quantidade, restante,
                                   payment_link, price_id, payment_intent, estornado_em)
  values (v_sessao, v_evento, v_email, v_user, v_qtd, case when v_ja_estornado then 0 else v_qtd end,
          nullif(trim(coalesce(p_payment_link, '')), ''),
          nullif(trim(coalesce(p_price_id, '')), ''),
          v_pi,
          case when v_ja_estornado then now() else null end);

  if v_ja_estornado then
    return jsonb_build_object('ok', true, 'creditado', false, 'motivo', 'reembolsado_antes', 'quantidade', 0);
  end if;
  if v_user is null then
    return jsonb_build_object('ok', true, 'creditado', false, 'pendente', true, 'quantidade', v_qtd);
  end if;

  insert into public.kimi_cotas (user_id, dia, usados_hoje, saldo_pacote)
  values (v_user, (now() at time zone 'America/Sao_Paulo')::date, 0, v_qtd)
  on conflict (user_id) do update
    set saldo_pacote = public.kimi_cotas.saldo_pacote + excluded.saldo_pacote,
        updated_at = now()
  returning saldo_pacote into v_saldo;

  return jsonb_build_object('ok', true, 'creditado', true, 'pendente', false,
                            'user_id', v_user, 'saldo_pacote', v_saldo, 'quantidade', v_qtd);
end $$;

revoke all on function public.creditar_pacote_kimi(text, text, text, text, text, text, integer) from public, anon, authenticated;
grant execute on function public.creditar_pacote_kimi(text, text, text, text, text, text, integer) to service_role;

-- Reembolso total: tira as perguntas do pacote que ainda não foram usadas (o saldo não fica negativo).
create or replace function public.estornar_pacote_kimi(p_payment_intent text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_pi text := nullif(trim(coalesce(p_payment_intent, '')), '');
  compra public.kimi_compras;
  v_tirar integer := 0;
  v_saldo integer;
begin
  if v_pi is null then return jsonb_build_object('ok', true, 'ignorado', 'sem_pagamento'); end if;
  perform pg_advisory_xact_lock(hashtext('trustio.kimi.pi.' || v_pi));
  select * into compra from public.kimi_compras where payment_intent = v_pi for update;
  if not found then
    insert into public.kimi_reembolsos_antecipados (payment_intent) values (v_pi)
    on conflict (payment_intent) do nothing;
    return jsonb_build_object('ok', true, 'antecipado', true);
  end if;
  if compra.estornado_em is not null then
    return jsonb_build_object('ok', true, 'ignorado', 'repetido');
  end if;
  v_tirar := compra.restante;
  update public.kimi_compras
     set estornado_em = now(), restante = 0
   where stripe_session_id = compra.stripe_session_id and estornado_em is null;
  if compra.user_id is not null and v_tirar > 0 then
    update public.kimi_cotas
       set saldo_pacote = greatest(0, saldo_pacote - v_tirar), updated_at = now()
     where user_id = compra.user_id
    returning saldo_pacote into v_saldo;
  end if;
  return jsonb_build_object('ok', true, 'estornado', true, 'saldo_pacote', coalesce(v_saldo, 0),
                            'quantidade', v_tirar);
end $$;

revoke all on function public.estornar_pacote_kimi(text) from public, anon, authenticated;
grant execute on function public.estornar_pacote_kimi(text) to service_role;
