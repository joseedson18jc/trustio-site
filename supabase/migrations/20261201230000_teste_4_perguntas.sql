-- 01/12/2026: teste grátis limitado a 4 perguntas (além da janela em dias), só texto,
-- com trava imediata depois da 4ª resposta para o site mostrar os planos.
-- Aplicado em produção em 01/12/2026; esta migração deixa o repositório igual ao banco.

CREATE OR REPLACE FUNCTION public.reserve_chat_message(p_user_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_limit integer := public.free_message_limit();
  v_dias integer := public.free_trial_days();
  v_intervalo constant interval := interval '5 seconds';
  v_trava constant interval := interval '180 seconds';
  v_lead public.crm_leads;
  v_email text;
  v_livre boolean;
  v_anterior public.crm_leads;
begin
  if not public.conta_acesso_permitido(p_user_id) then
    return jsonb_build_object('ok',false,'error','acesso_revogado');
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
    return jsonb_build_object('ok',false,'error','acesso_revogado');
  end if;

  v_livre := v_lead.acesso_modo = 'liberado' or v_lead.status = 'assinante' or v_lead.papel in ('admin', 'colaborador', 'cliente')
          or coalesce(v_lead.pago_chat_ate > now(), false);

  -- 01/12/2026: teste grátis com no máximo free_message_limit perguntas (4), além da janela em dias.
  -- Ao bater o limite, o teste termina agora (teste_fim = now()): o site trava e mostra os planos.
  if not v_livre and v_limit > 0 and v_lead.mensagens_usadas >= v_limit then
    -- A última pergunta ainda está sendo respondida: se ela falhar, é devolvida à cota. Não encerra
    -- o teste agora (senão a devolução viraria uma pergunta perdida); pede para aguardar.
    if v_lead.em_andamento_ate > now() then
      return jsonb_build_object('ok', false, 'error', 'aguarde_resposta',
        'retry_after', greatest(1, ceil(extract(epoch from v_lead.em_andamento_ate - now())))::integer);
    end if;
    perform set_config('trustio.teste_rpc', 'on', true);
    update public.crm_leads
       set teste_fim = case when teste_fim is null or teste_fim > now() then now() else teste_fim end,
           status = case when status = 'assinante' then status else 'trial_esgotado' end
     where id = v_lead.id
    returning * into v_lead;
    return jsonb_build_object('ok', false, 'error', 'trial_esgotado',
                              'used', v_lead.mensagens_usadas, 'limit', v_limit,
                              'trial_ends_at', v_lead.teste_fim, 'trial_days', v_dias);
  end if;

  -- Ritmo só no teste ainda aberto: teste vencido segue para trial_esgotado logo abaixo.
  if not v_livre and public.teste_ativo(v_lead.teste_fim) then
    if v_lead.em_andamento_ate > now() then
      return jsonb_build_object('ok', false, 'error', 'aguarde_resposta',
        'retry_after', greatest(1, ceil(extract(epoch from v_lead.em_andamento_ate - now())))::integer);
    end if;
    if v_lead.ultima_pergunta_em > now() - v_intervalo then
      return jsonb_build_object('ok', false, 'error', 'aguarde_intervalo',
        'retry_after', greatest(1, ceil(extract(epoch from v_lead.ultima_pergunta_em + v_intervalo - now())))::integer);
    end if;
  end if;

  v_anterior := v_lead;
  perform set_config('trustio.teste_rpc', 'on', true);
  update public.crm_leads
     set mensagens_usadas = mensagens_usadas + 1,
         status = case when status = 'assinante' then status else 'ativo' end,
         last_seen_at = now(),
         -- O teste grátis começa na primeira pergunta e dura free_trial_days.
         teste_fim = case when teste_fim is null and v_dias > 0 then now() + make_interval(days => v_dias) else teste_fim end,
         em_andamento_ate = case when v_livre then null else now() + v_trava end,
         ultima_pergunta_em = now()
   where id = v_lead.id
     and acesso_modo not in ('revogado','bloqueado','bloqueado_login')
     and (status <> 'cancelado' or acesso_modo='liberado')
     and (acesso_inicio is null or acesso_inicio<=now()) and (acesso_fim is null or acesso_fim>now())
     and (acesso_modo = 'liberado' or status = 'assinante' or papel in ('admin', 'colaborador', 'cliente')
          or coalesce(pago_chat_ate > now(), false)
          or (public.teste_ativo(teste_fim) and (v_limit <= 0 or mensagens_usadas < v_limit)))
  returning * into v_lead;

  if not found then
    v_lead := v_anterior;
    update public.crm_leads set status = 'trial_esgotado'
     where id = v_lead.id and status <> 'assinante';
    return jsonb_build_object('ok', false, 'error', 'trial_esgotado',
                              'used', v_lead.mensagens_usadas, 'limit', v_limit,
                              'trial_ends_at', v_lead.teste_fim, 'trial_days', v_dias);
  end if;

  return jsonb_build_object(
    'ok', true,
    'lead_id', v_lead.id,
    'used', v_lead.mensagens_usadas,
    'limit', case when v_livre then 0 else v_limit end,
    'subscriber', v_livre,
    'remaining', case when v_livre or v_limit <= 0 then null else greatest(0, v_limit - v_lead.mensagens_usadas) end,
    'trial_ends_at', case when v_livre then null else v_lead.teste_fim end,
    'trial_days', v_dias
  );
end $function$;

revoke all on function public.reserve_chat_message(uuid) from public, anon, authenticated;
grant execute on function public.reserve_chat_message(uuid) to service_role;

-- Chamada pela função chat depois da 4ª resposta do teste: encerra o teste na hora.
CREATE OR REPLACE FUNCTION public.encerrar_teste_por_cota(p_lead_id uuid)
 RETURNS timestamptz
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_limit integer := public.free_message_limit();
  v_fim timestamptz;
begin
  if v_limit <= 0 then return null; end if;
  perform set_config('trustio.teste_rpc', 'on', true);
  update public.crm_leads
     set teste_fim = now(),
         status = case when status = 'assinante' then status else 'trial_esgotado' end
   where id = p_lead_id
     and mensagens_usadas >= v_limit
     and not (acesso_modo = 'liberado' or status = 'assinante' or papel in ('admin','colaborador','cliente')
              or coalesce(pago_chat_ate > now(), false))
     and (teste_fim is null or teste_fim > now())
  returning teste_fim into v_fim;
  return v_fim;
end $function$;

revoke all on function public.encerrar_teste_por_cota(uuid) from public, anon, authenticated;
grant execute on function public.encerrar_teste_por_cota(uuid) to service_role;

insert into public.app_settings (key, value) values ('free_message_limit', '4'::jsonb)
on conflict (key) do update set value = excluded.value;
