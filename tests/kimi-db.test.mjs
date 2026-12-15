// Cota do Kimi no banco: 50 por dia em America/Sao_Paulo, pacote que não expira, crédito idempotente.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const migration = readFileSync(new URL("../supabase/migrations/20261215193000_kimi_k31.sql", import.meta.url), "utf8");
const uid = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;

async function setup() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create table public.crm_leads (
      id uuid primary key default gen_random_uuid(),
      user_id uuid, email text, origem text, status text,
      acesso_modo text, acesso_inicio timestamptz, acesso_fim timestamptz,
      papel text, pago_chat_ate timestamptz, mensagens_usadas integer not null default 0,
      teste_fim timestamptz
    );
    create unique index crm_leads_email_idx on public.crm_leads (lower(email));
    create function public.conta_acesso_permitido(p_user_id uuid) returns boolean language sql stable as $$
      select current_setting('test.acesso', true) is distinct from 'nao' $$;
    create function public.free_message_limit() returns integer language sql stable as $$ select 4 $$;
    create function public.free_trial_days() returns integer language sql stable as $$ select 3 $$;
    grant usage on schema auth to service_role, authenticated;
    grant execute on function auth.uid() to authenticated, service_role;
  `);
  await db.exec(migration);
  return db;
}

const como = async (db, id) => {
  await db.exec("reset role");
  await db.exec(`select set_config('request.jwt.claim.sub', '${id}', false)`);
  await db.exec("set role authenticated");
};

test("50 por dia, depois o pacote, e o dia anterior não conta", async () => {
  const db = await setup();
  const user = uid(1);
  await db.query("insert into auth.users values ($1, $2)", [user, "pessoa@exemplo.com"]);
  await db.query("insert into crm_leads (user_id, email, status, papel) values ($1, $2, 'assinante', 'cliente')", [user, "pessoa@exemplo.com"]);

  const uma = (await db.query("select reservar_kimi($1) r", [user])).rows[0].r;
  assert.equal(uma.ok, true);
  assert.equal(uma.fonte, "diario");
  assert.equal(uma.restantes_diarios, 49);
  assert.equal(uma.saldo_pacote, 0);
  assert.equal(uma.restantes, 49);
  const usadas = (await db.query("select mensagens_usadas from crm_leads where user_id = $1", [user])).rows[0].mensagens_usadas;
  assert.equal(usadas, 0, "não gasta a cota normal");

  await db.query("update kimi_cotas set dia = (now() at time zone 'America/Sao_Paulo')::date - 1, usados_hoje = 50 where user_id = $1", [user]);
  const reset = (await db.query("select reservar_kimi($1, 2) r", [user])).rows[0].r;
  assert.equal(reset.ok, true);
  assert.equal(reset.fonte, "diario");
  assert.equal(reset.restantes_diarios, 1, "o dia virou: as 50 de ontem não bloqueiam");

  const segunda = (await db.query("select reservar_kimi($1, 2) r", [user])).rows[0].r;
  assert.equal(segunda.fonte, "diario");
  assert.equal(segunda.restantes_diarios, 0);

  const semPacote = (await db.query("select reservar_kimi($1, 2) r", [user])).rows[0].r;
  assert.equal(semPacote.ok, false);
  assert.equal(semPacote.error, "kimi_limit");
  assert.equal(semPacote.restantes, 0);

  const credito = (await db.query(
    "select creditar_pacote_kimi($1,$2,$3,$4,$5,$6,$7) r",
    ["pessoa@exemplo.com", "evt_1", "cs_1", "plink_kimi", "price_kimi", "pi_k", 50],
  )).rows[0].r;
  assert.equal(credito.creditado, true);
  assert.equal(credito.saldo_pacote, 50);
  const deNovo = (await db.query(
    "select creditar_pacote_kimi($1,$2,$3,$4,$5,$6,$7) r",
    ["pessoa@exemplo.com", "evt_1", "cs_1", "plink_kimi", "price_kimi", "pi_k", 50],
  )).rows[0].r;
  assert.equal(deNovo.motivo, "repetido");
  assert.equal((await db.query("select saldo_pacote from kimi_cotas where user_id = $1", [user])).rows[0].saldo_pacote, 50);

  const doPacote = (await db.query("select reservar_kimi($1, 2) r", [user])).rows[0].r;
  assert.equal(doPacote.ok, true);
  assert.equal(doPacote.fonte, "pacote");
  assert.equal(doPacote.saldo_pacote, 49);
  assert.equal(doPacote.restantes, 49);

  await db.query("select devolver_kimi($1, 'pacote')", [user]);
  const sit = (await db.query("select kimi_situacao($1, 2) r", [user])).rows[0].r;
  assert.equal(sit.saldo_pacote, 50);
  assert.equal(sit.restantes_diarios, 0);
  assert.equal(sit.restantes, 50);
});

test("compra antes da conta entra no saldo quando a pessoa pergunta; reembolso não deixa saldo negativo", async () => {
  const db = await setup();
  const pendente = (await db.query(
    "select creditar_pacote_kimi($1,$2,$3,$4,$5,$6,50) r",
    ["novo@exemplo.com", "evt_p", "cs_p", "plink_kimi", "price_kimi", "pi_p"],
  )).rows[0].r;
  assert.equal(pendente.pendente, true);

  const user = uid(2);
  await db.query("insert into auth.users values ($1, $2)", [user, "novo@exemplo.com"]);
  await db.query("insert into crm_leads (user_id, email, status) values ($1, $2, 'assinante')", [user, "novo@exemplo.com"]);
  const sit = (await db.query("select kimi_situacao($1) r", [user])).rows[0].r;
  assert.equal(sit.saldo_pacote, 50);
  assert.equal(sit.restantes, 100, "50 do dia mais 50 do pacote");

  await db.query("update kimi_cotas set saldo_pacote = 10 where user_id = $1", [user]);
  const est = (await db.query("select estornar_pacote_kimi($1) r", ["pi_p"])).rows[0].r;
  assert.equal(est.estornado, true);
  assert.equal(est.saldo_pacote, 0);
  const outra = (await db.query("select estornar_pacote_kimi($1) r", ["pi_p"])).rows[0].r;
  assert.equal(outra.ignorado, "nao_e_pacote_kimi");
  assert.equal((await db.query("select kimi_situacao($1) r", [user])).rows[0].r.saldo_pacote, 0);
});

test("teste esgotado e acesso revogado não gastam o Kimi; a pessoa só lê a própria linha", async () => {
  const db = await setup();
  const user = uid(3);
  await db.query("insert into auth.users values ($1, $2)", [user, "teste@exemplo.com"]);
  await db.query(
    "insert into crm_leads (user_id, email, status, mensagens_usadas) values ($1, $2, 'trial_esgotado', 4)",
    [user, "teste@exemplo.com"],
  );
  const esgotado = (await db.query("select reservar_kimi($1) r", [user])).rows[0].r;
  assert.equal(esgotado.ok, false);
  assert.equal(esgotado.error, "trial_esgotado");
  assert.equal((await db.query("select count(*)::int n from kimi_cotas")).rows[0].n, 0);

  await db.exec("select set_config('test.acesso', 'nao', false)");
  const outro = uid(4);
  await db.query("insert into auth.users values ($1, $2)", [outro, "livre@exemplo.com"]);
  await db.query("insert into crm_leads (user_id, email, status) values ($1, $2, 'assinante')", [outro, "livre@exemplo.com"]);
  const revogado = (await db.query("select reservar_kimi($1) r", [outro])).rows[0].r;
  assert.equal(revogado.error, "acesso_revogado");
  await db.exec("select set_config('test.acesso', 'sim', false)");

  await db.query("insert into kimi_cotas (user_id, dia, usados_hoje, saldo_pacote) values ($1, (now() at time zone 'America/Sao_Paulo')::date, 1, 3)", [user]);
  await como(db, user);
  const minha = (await db.query("select saldo_pacote from kimi_cotas")).rows;
  assert.deepEqual(minha.map((r) => r.saldo_pacote), [3]);
  await assert.rejects(db.query("update kimi_cotas set saldo_pacote = 999"), /permission denied|42501/);
  await db.exec("reset role");
  assert.equal((await db.query("select saldo_pacote from kimi_cotas where user_id = $1", [user])).rows[0].saldo_pacote, 3);
});
