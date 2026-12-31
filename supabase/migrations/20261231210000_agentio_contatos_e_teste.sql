-- App iOS e contas comuns: contatos públicos do Agentio, e o teste de 3 dias no WhatsApp.
--
-- 1. hermes_numero e hermes_telegram são o número e o bot que a pessoa abre. app_settings
--    continua fechado para o resto: a política nova só deixa a conta autenticada ler essas
--    duas chaves. O app já faz
--      from("app_settings").select("key,value").in("key", ["hermes_numero", "hermes_telegram"])
--    com a sessão da pessoa. Não precisa de outra chamada.
--
-- 2. O teste foi desligado em 19/10/2026 (20261019130000) porque o Agentio no WhatsApp
--    passa pelo Baileys. A chave volta a true. O pedido, com o e-mail já confirmado,
--    ativa o teste na hora: no app a pessoa já entrou, e a confirmação do e-mail não
--    dispara de novo. Sem e-mail confirmado, o pedido fica em "solicitado" e a
--    confirmação ativa, como antes. Um teste por conta (ativo ou encerrado não recomeça)
--    e um teste por número, comparando também com e sem o 55.

drop policy if exists "conta le contatos publicos do agentio" on public.app_settings;
create policy "conta le contatos publicos do agentio"
  on public.app_settings for select to authenticated
  using (key in ('hermes_numero', 'hermes_telegram'));

insert into public.app_settings (key, value)
values ('whatsapp_teste_aberto', 'true'::jsonb)
on conflict (key) do update
  set value = 'true'::jsonb, updated_at = now()
  where public.app_settings.value is distinct from 'true'::jsonb;

create or replace function public.request_whatsapp_trial(p_numero text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_num text := regexp_replace(coalesce(p_numero, ''), '\D', '', 'g');
  v_lead public.crm_leads;
  v_confirmado boolean;
  v_br text;
begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'error', 'unauthorized'); end if;
  if not public.teste_whatsapp_aberto() then return jsonb_build_object('ok', false, 'error', 'teste_encerrado'); end if;
  if length(v_num) < 10 or length(v_num) > 15 then return jsonb_build_object('ok', false, 'error', 'numero_invalido'); end if;

  select * into v_lead from public.crm_leads where user_id = auth.uid();
  if not found then return jsonb_build_object('ok', false, 'error', 'lead_inexistente'); end if;

  -- Ativo ou encerrado: esta conta já usou o teste. Devolve o estado e não recomeça.
  if v_lead.whatsapp_trial_status in ('ativo', 'encerrado') then
    return jsonb_build_object('ok', true, 'status', v_lead.whatsapp_trial_status, 'numero', v_lead.whatsapp_numero,
      'requested_at', v_lead.whatsapp_trial_requested_at, 'started_at', v_lead.whatsapp_trial_started_at, 'ends_at', v_lead.whatsapp_trial_ends_at);
  end if;

  v_br := public.whatsapp_br(v_num);
  if exists (
    select 1 from public.crm_leads o
     where o.id <> v_lead.id
       and o.whatsapp_trial_status in ('solicitado', 'ativo', 'encerrado')
       and (
         regexp_replace(coalesce(o.whatsapp_numero, ''), '\D', '', 'g') = v_num
         or (v_br is not null and public.whatsapp_br(o.whatsapp_numero) = v_br)
       )
  ) then
    return jsonb_build_object('ok', false, 'error', 'numero_em_uso');
  end if;

  select email_confirmed_at is not null into v_confirmado from auth.users where id = auth.uid();

  perform set_config('trustio.lead_rpc', 'on', true);
  if v_lead.whatsapp_trial_status = 'nao_solicitado' then
    update public.crm_leads
       set whatsapp_numero = v_num, whatsapp_trial_status = 'solicitado', whatsapp_trial_requested_at = now()
     where id = v_lead.id
     returning * into v_lead;
  elsif v_lead.whatsapp_numero is distinct from v_num and v_lead.whatsapp_trial_status = 'solicitado' then
    update public.crm_leads set whatsapp_numero = v_num where id = v_lead.id returning * into v_lead;
  end if;

  -- Quem já confirmou o e-mail não passa de novo pelo gatilho da confirmação.
  if coalesce(v_confirmado, false) and v_lead.whatsapp_trial_status = 'solicitado' then
    perform set_config('trustio.ativacao_automatica', 'on', true);
    update public.crm_leads
       set whatsapp_trial_status = 'ativo'
     where id = v_lead.id
     returning * into v_lead;
    perform set_config('trustio.ativacao_automatica', 'off', true);
  end if;
  perform set_config('trustio.lead_rpc', 'off', true);

  return jsonb_build_object('ok', true, 'status', v_lead.whatsapp_trial_status, 'numero', v_lead.whatsapp_numero,
    'requested_at', v_lead.whatsapp_trial_requested_at, 'started_at', v_lead.whatsapp_trial_started_at, 'ends_at', v_lead.whatsapp_trial_ends_at);
end $$;

revoke execute on function public.request_whatsapp_trial(text) from public, anon;
grant execute on function public.request_whatsapp_trial(text) to authenticated;
