// Contatos públicos do Agentio e o teste de 3 dias: leitura só das duas chaves,
// ativação para quem já confirmou o e-mail, um teste por conta e por número.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const migration = (name) => readFileSync(new URL("../supabase/migrations/" + name, import.meta.url), "utf8");
const uid = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;

async function setup() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create table public.admins (user_id uuid primary key);
    create function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
      select exists (select 1 from public.admins where user_id = auth.uid()) $$;
    grant execute on function public.is_admin() to authenticated, anon;
    create table public.app_settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
    create table public.crm_leads (
      id uuid primary key,
      user_id uuid,
      email text,
      telefone text,
      whatsapp_numero text,
      whatsapp_trial_status text not null default 'nao_solicitado',
      whatsapp_trial_requested_at timestamptz,
      whatsapp_trial_started_at timestamptz,
      whatsapp_trial_ends_at timestamptz,
      whatsapp_ativacao text
    );
    grant usage on schema auth to authenticated, anon;
    grant execute on function auth.uid() to authenticated, anon;
    grant select on public.app_settings to authenticated, anon;
    grant select on public.crm_leads to authenticated;
  `);
  await db.exec(migration("20261008040000_whatsapp_55.sql").split("create or replace function public.normalizar_whatsapp_afiliado")[0]);
  await db.exec(migration("20261019130000_desliga_teste_whatsapp.sql"));
  await db.exec(`
    insert into public.app_settings (key, value) values
      ('hermes_numero', '"5511918750333"'::jsonb),
      ('hermes_telegram', '"@trustio_hermes"'::jsonb),
      ('hermes_prompt', '"segredo"'::jsonb),
      ('hermes_trial_dias', '3'::jsonb);
    alter table public.app_settings enable row level security;
    create policy "admins read settings" on public.app_settings for select to authenticated using (public.is_admin());
    create or replace function public.whatsapp_trial_inicio()
    returns trigger language plpgsql set search_path = public as $$
    declare v_dias integer;
    begin
      if new.whatsapp_trial_status = 'ativo' and old.whatsapp_trial_status is distinct from 'ativo' then
        if new.whatsapp_trial_started_at is not distinct from old.whatsapp_trial_started_at then
          select coalesce((value #>> '{}')::integer, 3) into v_dias from public.app_settings where key = 'hermes_trial_dias';
          new.whatsapp_trial_started_at := now();
          new.whatsapp_trial_ends_at := now() + make_interval(days => greatest(1, coalesce(v_dias, 3)));
        end if;
        new.whatsapp_ativacao := case when current_setting('trustio.ativacao_automatica', true) = 'on' then 'automatica' else 'equipe' end;
      end if;
      return new;
    end $$;
    create trigger crm_leads_whatsapp_inicio before update of whatsapp_trial_status on public.crm_leads
      for each row execute function public.whatsapp_trial_inicio();
  `);
  await db.exec(migration("20261231210000_agentio_contatos_e_teste.sql"));
  await db.query("insert into auth.users values ($1, 'admin@test', now()), ($2, 'a@test', now()), ($3, 'b@test', now()), ($4, 'c@test', null)", [uid(1), uid(2), uid(3), uid(4)]);
  await db.query("insert into public.admins values ($1)", [uid(1)]);
  await db.query("insert into public.crm_leads (id, user_id, email) values ($1,$1,'a@test'), ($2,$2,'b@test'), ($3,$3,'c@test')", [uid(2), uid(3), uid(4)]);
  const actor = async (n, role = "authenticated") => {
    await db.exec("reset role");
    await db.exec(`select set_config('request.jwt.claim.sub', '${n ? uid(n) : ""}', false)`);
    if (role) await db.exec(`set role ${role}`);
  };
  return { db, actor };
}

test("conta autenticada lê só o número e o Telegram do Agentio", async () => {
  const { db, actor } = await setup();
  try {
    await actor(2);
    const rows = (await db.query("select key from public.app_settings order by key")).rows.map((r) => r.key);
    assert.deepEqual(rows, ["hermes_numero", "hermes_telegram"]);
    await actor(1);
    const admin = (await db.query("select key from public.app_settings where key = 'hermes_prompt'")).rows;
    assert.equal(admin.length, 1);
    await actor(null, "anon");
    assert.equal((await db.query("select key from public.app_settings")).rows.length, 0);
  } finally {
    await db.close();
  }
});

test("teste aberto: e-mail confirmado ativa na hora, e o mesmo número não serve a outra conta", async () => {
  const { db, actor } = await setup();
  try {
    assert.equal((await db.query("select public.teste_whatsapp_aberto() aberto")).rows[0].aberto, true);
    await actor(2);
    const first = (await db.query("select public.request_whatsapp_trial('11 99999-9999') r")).rows[0].r;
    assert.equal(first.ok, true);
    assert.equal(first.status, "ativo");
    assert.ok(first.ends_at);
    const again = (await db.query("select public.request_whatsapp_trial('11 98888-8888') r")).rows[0].r;
    assert.equal(again.status, "ativo");
    assert.equal(again.numero, "11999999999");
    await actor(3);
    const other = (await db.query("select public.request_whatsapp_trial('5511999999999') r")).rows[0].r;
    assert.deepEqual(other, { ok: false, error: "numero_em_uso" });
    await actor(4);
    const pending = (await db.query("select public.request_whatsapp_trial('11977777777') r")).rows[0].r;
    assert.equal(pending.ok, true);
    assert.equal(pending.status, "solicitado");
  } finally {
    await db.close();
  }
});

test("a migração pode rodar de novo sem fechar o teste", async () => {
  const { db } = await setup();
  try {
    await db.exec(migration("20261231210000_agentio_contatos_e_teste.sql"));
    assert.equal((await db.query("select value from public.app_settings where key = 'whatsapp_teste_aberto'")).rows[0].value, true);
  } finally {
    await db.close();
  }
});
