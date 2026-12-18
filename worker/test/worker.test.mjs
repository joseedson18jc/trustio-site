// Exercita o worker com fetch simulado: nada sai para a rede.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker from "../src/index.js";

const env = {
  SUPABASE_URL: "https://exemplo.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "chave-de-servico",
  RESEND_API_KEY: "chave-resend",
  EMAIL_FROM: "Trustio <no-reply@send.trustio.com.br>",
  SITE_URL: "https://trustio.com.br",
  API_URL: "https://api.trustio.com.br",
};

let enviados = [];
let rpcs = [];
let respostaRpc = { ok: true, token: "a".repeat(64) };

globalThis.fetch = async (url, opts) => {
  const u = String(url);
  if (u.includes("/rest/v1/rpc/")) {
    rpcs.push({ nome: u.split("/rpc/")[1], args: JSON.parse(opts.body) });
    return new Response(JSON.stringify(respostaRpc), { status: 200 });
  }
  if (u.includes("api.resend.com")) {
    enviados.push(JSON.parse(opts.body));
    return new Response("{}", { status: 200 });
  }
  throw new Error("fetch inesperado: " + u);
};

const req = (metodo, caminho, corpo, tipo = "application/json") =>
  new Request("https://api.trustio.com.br" + caminho, {
    method: metodo,
    headers: { origin: "https://trustio.com.br", ...(corpo ? { "content-type": tipo } : {}) },
    body: corpo,
  });

let falhas = 0;
const ok = (cond, msg, extra = "") => {
  console.log((cond ? "  ok   " : "  FALHA") + "  " + msg + (extra ? "  → " + extra : ""));
  if (!cond) falhas++;
};

// 1 · saúde e o formato do link
let r = await worker.fetch(req("GET", "/saude"), env);
let d = await r.json();
ok(r.status === 200, "/saude responde 200");
ok(d.supabase && d.resend, "/saude confirma configuração");
ok(d.exemplo_de_link === "https://api.trustio.com.br/confirm?token=TOKEN_DE_EXEMPLO",
   "link de exemplo bem formado", d.exemplo_de_link);
ok(!/[}{]/.test(d.exemplo_de_link), "link sem chave sobrando (o bug antigo)");

// 1b · o diagnóstico da chave saiu: /saude não chama o Supabase nem diz nada da chave
{
  const fetchOriginal = globalThis.fetch;
  let chamou = false;
  globalThis.fetch = async () => { chamou = true; return new Response("{}", { status: 200 }); };
  const r = await worker.fetch(req("GET", "/saude?verificar=supabase&sha256=" + "0".repeat(64)), env);
  globalThis.fetch = fetchOriginal;
  const corpo = await r.text();
  ok(!chamou && !corpo.includes("chave_supabase") && !corpo.includes(env.SUPABASE_SERVICE_ROLE_KEY),
     "/saude?verificar não chama o Supabase nem descreve a chave");
}

// 2 · inscrição por JSON
enviados = []; rpcs = [];
r = await worker.fetch(req("POST", "/signup", JSON.stringify({
  email: " Pessoa@Exemplo.com.BR ", nome: "Pessoa Teste", whatsapp: "+55 11 90000-0000",
  tipo: "Para minha empresa", segmento: "Jurídico", acesso: "Pré-assinatura", plano: "mensal",
  observacao: "urgente", origem: "espera.html",
})), env);
d = await r.json();
ok(r.status === 200 && d.ok, "POST /signup aceita");
ok(rpcs[0]?.nome === "registrar_optin", "chamou registrar_optin");
ok(rpcs[0]?.args.p_email === "pessoa@exemplo.com.br", "e-mail normalizado", rpcs[0]?.args.p_email);
ok(rpcs[0]?.args.p_tipo === "b2b", "empresa vira b2b");
ok(rpcs[0]?.args.p_telefone === "+55 11 90000-0000", "whatsapp vira telefone");
ok(/Pré-assinatura/.test(rpcs[0]?.args.p_notas || ""), "extras viram notas", rpcs[0]?.args.p_notas);
const link = (enviados[0]?.html || "").match(/https:\/\/api\.trustio\.com\.br\/confirm\?token=[a-f0-9]+/)?.[0];
ok(enviados.length === 1, "um e-mail enviado");
ok(link === "https://api.trustio.com.br/confirm?token=" + "a".repeat(64), "link do e-mail correto", link);
ok(!/token=\*\*\*|token=[^"'\s]*[}{]/.test(enviados[0]?.html || ""), "e-mail sem link malformado");
ok(enviados[0]?.from.includes("send.trustio.com.br"), "remetente no domínio verificado");
ok(Boolean(enviados[0]?.text), "e-mail tem versão em texto");

// 3 · armadilha de robô
enviados = [];
r = await worker.fetch(req("POST", "/signup", JSON.stringify({ email: "robo@exemplo.com.br", _honey: "x" })), env);
ok((await r.json()).ok && enviados.length === 0, "honeypot: responde ok e não envia nada");

// 4 · já confirmado antes: não reenvia, e responde igual
enviados = []; respostaRpc = { ok: true, ja_confirmado: true };
r = await worker.fetch(req("POST", "/signup", JSON.stringify({ email: "ja@exemplo.com.br" })), env);
ok((await r.json()).ok && enviados.length === 0, "quem já confirmou não recebe outro e-mail");

// 5 · formulário sem JavaScript
respostaRpc = { ok: true, token: "b".repeat(64) };
r = await worker.fetch(req("POST", "/signup", "email=sem-js%40exemplo.com.br&_next=https%3A%2F%2Ftrustio.com.br%2Fobrigado.html",
  "application/x-www-form-urlencoded"), env);
ok(r.status === 303 && r.headers.get("location") === "https://trustio.com.br/obrigado.html",
   "sem JavaScript, redireciona", r.headers.get("location"));

// 5b · o destino do redirect vem do corpo da requisição: só vale o próprio site,
//      senão api.trustio.com.br vira trampolim de phishing.
const PADRAO = "https://trustio.com.br/obrigado.html?lista=espera";
for (const [bruto, esperado, caso] of [
  ["https://atacante.example/phish", PADRAO, "domínio externo recusado"],
  ["//atacante.example/phish", PADRAO, "barra dupla recusada"],
  ["https://trustio.com.br.atacante.example/x", PADRAO, "domínio parecido recusado"],
  ["javascript:alert(1)", PADRAO, "esquema javascript recusado"],
  ["http://localhost:8080/x", PADRAO, "localhost recusado em produção"],
  ["http://127.0.0.1:8765/x", PADRAO, "loopback recusado em produção"],
  ["http://trustio.com.br/x", PADRAO, "http no domínio próprio recusado"],
  ["/obrigado.html?lista=pre", "https://trustio.com.br/obrigado.html?lista=pre", "caminho relativo aceito"],
  ["https://www.trustio.com.br/obrigado.html", "https://www.trustio.com.br/obrigado.html", "subdomínio próprio aceito"],
  ["", PADRAO, "sem _next usa o padrão"],
]) {
  r = await worker.fetch(req("POST", "/signup",
    "email=redir%40exemplo.com.br&_next=" + encodeURIComponent(bruto),
    "application/x-www-form-urlencoded"), env);
  ok(r.status === 303 && r.headers.get("location") === esperado, caso, r.headers.get("location"));
}

// 5c · em desenvolvimento, o destino vale se bater com a origem de SITE_URL
const envLocal = { ...env, SITE_URL: "http://localhost:8765" };
r = await worker.fetch(req("POST", "/signup",
  "email=dev%40exemplo.com.br&_next=" + encodeURIComponent("http://localhost:8765/obrigado.html"),
  "application/x-www-form-urlencoded"), envLocal);
ok(r.headers.get("location") === "http://localhost:8765/obrigado.html",
   "em dev, a própria origem de SITE_URL é aceita", r.headers.get("location"));
r = await worker.fetch(req("POST", "/signup",
  "email=dev%40exemplo.com.br&_next=" + encodeURIComponent("http://localhost:9999/x"),
  "application/x-www-form-urlencoded"), envLocal);
ok(r.headers.get("location") === "http://localhost:8765/obrigado.html?lista=espera",
   "em dev, outra porta continua recusada", r.headers.get("location"));

// 6 · falha no envio não mente que deu certo
const fetchBom = globalThis.fetch;
globalThis.fetch = async (u, o) => u.includes("resend") ? new Response("dominio nao verificado", { status: 403 }) : fetchBom(u, o);
r = await worker.fetch(req("POST", "/signup", JSON.stringify({ email: "falha@exemplo.com.br" })), env);
d = await r.json();
ok(r.status === 502 && d.error === "email_nao_enviado", "envio falhou → erro honesto", d.error);
globalThis.fetch = fetchBom;

// 7 · confirmação
respostaRpc = { ok: true, email: "pessoa@exemplo.com.br" };
r = await worker.fetch(req("GET", "/confirm?token=" + "a".repeat(64)), env);
let html = await r.text();
ok(r.status === 200 && /Inscrição confirmada/.test(html), "token válido confirma");

respostaRpc = { ok: false, error: "token_expirado" };
r = await worker.fetch(req("GET", "/confirm?token=velho"), env);
ok(r.status === 410 && /expirado/i.test(await r.text()), "token expirado diz que expirou");

respostaRpc = { ok: false, error: "token_invalido" };
r = await worker.fetch(req("GET", "/confirm?token=errado"), env);
ok(r.status === 400 && /inválido/i.test(await r.text()), "token errado recusa");

r = await worker.fetch(req("GET", "/confirm"), env);
ok(r.status === 400 && /incompleto/i.test(await r.text()), "sem token explica o que houve");

// 8 · rota desconhecida e CORS
r = await worker.fetch(req("GET", "/nada"), env);
ok(r.status === 404, "rota desconhecida devolve 404");
r = await worker.fetch(req("OPTIONS", "/signup"), env);
ok(r.status === 204 && r.headers.get("access-control-allow-origin") === "https://trustio.com.br", "preflight ok");

// 8b · relé de voz: Origin fora da lista continua 403; sem Origin o upgrade segue
r = await worker.fetch(new Request("https://api.trustio.com.br/voz/tempo-real", {
  headers: { upgrade: "websocket", origin: "https://evil.example", "sec-websocket-protocol": "trustio-ios, jwt.a.b.c" },
}), env);
ok(r.status === 403 && await r.text() === "origem", "relé com Origin de outro site: 403 mesmo com trustio-ios");
r = await worker.fetch(new Request("https://api.trustio.com.br/voz/tempo-real"), env);
ok(r.status === 401, "GET /voz/tempo-real sem Origin não é 403");
{
  const Original = globalThis.Response;
  const socket = () => ({ readyState: 1, accept() {}, addEventListener() {}, send() {}, close() {} });
  globalThis.WebSocketPair = function () { return { 0: socket(), 1: socket() }; };
  globalThis.Response = class extends Original {
    constructor(body, init = {}) {
      const status = init.status ?? 200;
      super(body, { ...init, status: status === 101 ? 200 : status });
      Object.defineProperty(this, "status", { value: status });
    }
  };
  try {
    r = await worker.fetch(new Request("https://api.trustio.com.br/voz/tempo-real", {
      headers: { upgrade: "websocket", "sec-websocket-protocol": "jwt.a.b.c" },
    }), env, { waitUntil(p) { p.catch(() => {}); } });
    ok(r.status === 101, "relé sem Origin e sem trustio-ios: 101, a conta é o JWT");
  } finally {
    globalThis.Response = Original;
    delete globalThis.WebSocketPair;
  }
}

// 9 · e-mail com formato inválido é recusado antes de gravar
rpcs = []; enviados = [];
r = await worker.fetch(req("POST", "/signup", JSON.stringify({ email: "sem-arroba.com.br" })), env);
ok(r.status === 400 && (await r.json()).error === "email_invalido" && !rpcs.length && !enviados.length,
   "e-mail inválido recusado sem gravar nem enviar");

// 10 · modo D1 (provisório): o SQL real roda no SQLite do Node, com chaves estrangeiras
//      ligadas como no D1, e db.batch() é uma transação
function d1Falso() {
  const sql = new DatabaseSync(":memory:");
  sql.exec("PRAGMA foreign_keys = ON");
  sql.exec(readFileSync(new URL("../migrations/0001_lista_de_espera.sql", import.meta.url), "utf8"));
  const falhar = []; // expressões: um comando que casar falha, como uma escrita do D1 que cai
  const executar = (q, args) => {
    if (falhar.some((re) => re.test(q))) throw new Error("d1 indisponível");
    const st = sql.prepare(q);
    if (/^\s*SELECT/i.test(q)) return { results: st.all(...args), meta: { changes: 0 } };
    return { results: [], meta: { changes: Number(st.run(...args).changes) } };
  };
  const preparar = (q) => {
    let args = [];
    const st = {
      q, get args() { return args; },
      bind(...a) { args = a.map((v) => v ?? null); return st; },
      async first() { return executar(q, args).results[0] ?? null; },
      async run() { return executar(q, args); },
      async all() { return executar(q, args); },
    };
    return st;
  };
  return {
    sql, falhar,
    prepare: preparar,
    async batch(sts) {
      sql.exec("BEGIN");
      try { const r = sts.map((st) => executar(st.q, st.args)); sql.exec("COMMIT"); return r; }
      catch (e) { sql.exec("ROLLBACK"); throw e; }
    },
  };
}
function kvFalso() {
  const dados = new Map();
  return {
    dados,
    async get(k) { return dados.has(k) ? dados.get(k) : null; },
    async put(k, v) { dados.set(k, String(v)); },
    async delete(k) { dados.delete(k); },
  };
}
const db = d1Falso();
const kv = kvFalso();
const envD1 = { ...env, ARMAZENAMENTO: "d1", DB: db, SIGNUPS: kv };
const leadD1 = (e) => db.sql.prepare("SELECT * FROM leads WHERE email = ?").get(e);
const linksDe = (e) => db.sql.prepare("SELECT token FROM links WHERE email = ?").all(e).map((l) => l.token);
const linkDe = (m) => (m?.html || "").match(/confirm\?token=([a-f0-9]{64})/)?.[1];
const confirma = async (t) => (await worker.fetch(req("GET", "/confirm?token=" + t), envD1)).status;
const inscreve = async (corpo) => worker.fetch(req("POST", "/signup", JSON.stringify(corpo)), envD1);
const envelhecer = (e) => db.sql.prepare("UPDATE leads SET ultimo_link_em = '2000-01-01T00:00:00.000Z' WHERE email = ?").run(e);
const comResendFalhando = async (fn) => {
  globalThis.fetch = async (u, o) => u.includes("resend") ? new Response("erro", { status: 500 }) : fetchBom(u, o);
  try { return await fn(); } finally { globalThis.fetch = fetchBom; }
};
const comD1Falhando = async (re, fn) => {
  db.falhar.push(re);
  try { return await fn(); } finally { db.falhar.length = 0; }
};

d = await (await worker.fetch(req("GET", "/saude"), envD1)).json();
ok(d.armazenamento === "d1" && d.d1 === true, "/saude mostra o modo d1");

const P = "pessoa.d1@exemplo.com.br";
rpcs = []; enviados = [];
const inscricao = {
  _honey: "", origem: "espera.html", nome: "Pessoa D1", email: " Pessoa.D1@Exemplo.com.BR ", telefone: "",
  tipo: "B2C — para mim", plano: "Mensal R$ 79", acesso: "Lista gratuita — acesso em 1º/10",
};
r = await inscreve(inscricao);
d = await r.json();
let ld = leadD1(P);
ok(r.status === 200 && d.ok && rpcs.length === 0, "d1: POST /signup aceita, sem chamar o Supabase");
ok(ld?.status === "pendente" && ld.nome === "Pessoa D1" && ld.tipo === "b2c" && ld.origem === "espera.html" && ld.ultimo_link_em,
   "d1: lead pendente gravado", JSON.stringify(ld));
ok(/Mensal R\$ 79/.test(ld?.notas || ""), "d1: extras viram notas");
const t1 = linkDe(enviados[0]);
ok(enviados.length === 1 && linksDe(P).join() === t1, "d1: um e-mail, com o link gravado");

r = await inscreve(inscricao);
ok(r.status === 200 && enviados.length === 1 && linksDe(P).length === 1, "d1: reenvio imediato não duplica link nem e-mail");

envelhecer(P);
r = await inscreve({ email: P, telefone: "+55 11 90000-0000", origem: "planos.html" });
const t2 = linkDe(enviados[1]);
ld = leadD1(P);
ok(r.status === 200 && enviados.length === 2 && t2 !== t1 && linksDe(P).join() === t2, "d1: depois do intervalo, link novo e o anterior apagado");
ok(ld.nome === "Pessoa D1" && ld.telefone === "+55 11 90000-0000" && ld.origem === "espera.html",
   "d1: campo vazio não apaga, campo novo entra, a primeira origem fica");
ok(await confirma(t1) === 400, "d1: link substituído não confirma");
ok(await confirma(t2) === 200, "d1: link atual confirma");
ld = leadD1(P);
ok(ld.status === "confirmado" && ld.confirmado_em && !linksDe(P).length, "d1: lead confirmado e links apagados");
ok(await confirma(t2) === 400, "d1: o mesmo link não vale duas vezes");

envelhecer(P);
r = await inscreve(inscricao);
ok(r.status === 200 && enviados.length === 2 && leadD1(P).status === "confirmado" && !linksDe(P).length,
   "d1: quem já confirmou não recebe outro e-mail nem volta a pendente");

// link vencido
await inscreve({ email: "vence@exemplo.com.br" });
const tv = linkDe(enviados.at(-1));
db.sql.prepare("UPDATE links SET expira_em = '2000-01-01T00:00:00.000Z' WHERE token = ?").run(tv);
ok(await confirma(tv) === 410, "d1: link vencido diz que expirou");

// falha da Resend na primeira inscrição: erro honesto, lead salvo, trava liberada
const F = "falha.d1@exemplo.com.br";
r = await comResendFalhando(() => inscreve({ email: F, nome: "Falha" }));
ok(r.status === 502 && (await r.json()).error === "email_nao_enviado" && leadD1(F)?.nome === "Falha"
   && !linksDe(F).length && leadD1(F).ultimo_link_em === null,
   "d1: envio falhou → erro honesto, lead salvo, sem link órfão, trava liberada");
let antes = enviados.length;
r = await inscreve({ email: F });
ok(r.status === 200 && enviados.length === antes + 1, "d1: nova tentativa depois da falha envia");

// reenvio que falha: o link entregue continua valendo e os dados novos ficam
const R = "reenvio.d1@exemplo.com.br";
await inscreve({ email: R, origem: "planos.html" });
const tr = linkDe(enviados.at(-1));
envelhecer(R);
r = await comResendFalhando(() => inscreve({ email: R, empresa: "Empresa Nova" }));
ok(r.status === 502 && linksDe(R).join() === tr, "d1: reenvio que falha mantém só o link anterior");
ok(leadD1(R).empresa === "Empresa Nova" && leadD1(R).origem === "planos.html", "d1: reenvio que falha ainda grava os dados novos");
ok(await confirma(tr) === 200, "d1: o link anterior confirma depois da falha");

// o e-mail saiu mas a baixa dos links anteriores falhou: o link novo confirma
const Q = "quebra.d1@exemplo.com.br";
await inscreve({ email: Q });
const tq1 = linkDe(enviados.at(-1));
envelhecer(Q);
r = await comD1Falhando(/^DELETE FROM links WHERE email = \?1 AND token <> \?2/, () => inscreve({ email: Q }));
const tq2 = linkDe(enviados.at(-1));
ok(r.status === 200 && linksDe(Q).length === 2, "d1: baixa pós-envio falhou → a inscrição responde ok");
ok(await confirma(tq2) === 200 && !linksDe(Q).length && await confirma(tq1) === 400,
   "d1: o link novo confirma e a confirmação apaga também o anterior");

// a inscrição inteira falha no D1: nada é gravado nem enviado
antes = enviados.length;
r = await comD1Falhando(/INSERT INTO links/, () => inscreve({ email: "nada@exemplo.com.br", nome: "Nada" }));
ok(r.status === 502 && !leadD1("nada@exemplo.com.br") && enviados.length === antes, "d1: falha no batch da inscrição não grava nada pela metade");

// a confirmação falha no D1: nada muda e o mesmo link confirma depois
const C = "confirma.d1@exemplo.com.br";
await inscreve({ email: C });
const tc = linkDe(enviados.at(-1));
ok(await comD1Falhando(/^DELETE FROM links WHERE email = \?1 AND EXISTS/, () => confirma(tc)) === 503
   && leadD1(C).status === "pendente" && linksDe(C).length === 1, "d1: confirmação que falha não deixa nada pela metade");
ok(await confirma(tc) === 200 && leadD1(C).status === "confirmado", "d1: o mesmo link confirma na nova tentativa");

// links gravados no KV antes da troca continuam confirmando
const K = "antigo.kv@exemplo.com.br", tk = "c".repeat(64);
kv.dados.set("token:" + tk, JSON.stringify({ email: K }));
kv.dados.set("lead:" + K, JSON.stringify({ email: K, nome: "Antigo", origem: "espera.html", status: "pendente", criado_em: "2026-09-24T07:40:00.000Z",
  token: tk, token_expira_em: new Date(Date.now() + 3600e3).toISOString() }));
ok(await confirma(tk) === 200 && leadD1(K)?.status === "confirmado" && leadD1(K).nome === "Antigo" && !kv.dados.has("token:" + tk),
   "d1: link antigo do KV confirma e o lead entra no D1");
ok(await confirma(tk) === 400, "d1: o link antigo do KV não vale duas vezes");
const tk2 = "d".repeat(64);
kv.dados.set("token:" + tk2, JSON.stringify({ email: "vencido.kv@exemplo.com.br" }));
kv.dados.set("lead:vencido.kv@exemplo.com.br", JSON.stringify({ token: tk2, token_expira_em: "2000-01-01T00:00:00.000Z" }));
ok(await confirma(tk2) === 410, "d1: link antigo do KV vencido diz que expirou");
const tk3 = "e".repeat(64);
kv.dados.set("token:" + tk3, JSON.stringify({ email: "sem-prazo.kv@exemplo.com.br" }));
kv.dados.set("lead:sem-prazo.kv@exemplo.com.br", JSON.stringify({ token: tk3 }));
ok(await confirma(tk3) === 410, "d1: link antigo do KV sem prazo não vale para sempre");

const tk4 = "f".repeat(64);
kv.dados.set("token:" + tk4, JSON.stringify({ email: "prazo-na-chave.kv@exemplo.com.br", expira_em: new Date(Date.now() + 3600e3).toISOString() }));
kv.dados.set("lead:prazo-na-chave.kv@exemplo.com.br", JSON.stringify({ email: "prazo-na-chave.kv@exemplo.com.br", status: "pendente" }));
ok(await confirma(tk4) === 200 && leadD1("prazo-na-chave.kv@exemplo.com.br")?.status === "confirmado",
   "d1: link do KV com o prazo na chave do token também confirma");

// quem só existe no KV entra no D1 como estava antes de uma nova inscrição
const KC = "confirmado.kv@exemplo.com.br";
kv.dados.set("lead:" + KC, JSON.stringify({ email: KC, nome: "Confirmado KV", empresa: "Empresa KV", origem: "planos.html",
  status: "confirmado", confirmado_em: "2026-09-24T07:37:00.000Z", criado_em: "2026-09-24T07:36:00.000Z" }));
antes = enviados.length;
r = await inscreve({ email: KC, telefone: "+55 11 91111-1111" });
ld = leadD1(KC);
ok(r.status === 200 && enviados.length === antes && ld?.status === "confirmado" && ld.confirmado_em === "2026-09-24T07:37:00.000Z",
   "d1: confirmado no KV continua confirmado e não recebe outro link", JSON.stringify(ld));
ok(ld.nome === "Confirmado KV" && ld.empresa === "Empresa KV" && ld.origem === "planos.html" && ld.telefone === "+55 11 91111-1111",
   "d1: campos do KV preservados, campo novo entra");
const KM = "marca.kv@exemplo.com.br";
kv.dados.set("confirmado:" + KM, JSON.stringify({ confirmado_em: "2026-09-24T07:38:00.000Z" }));
kv.dados.set("lead:" + KM, JSON.stringify({ email: KM, status: "pendente" }));
r = await inscreve({ email: KM });
ok(r.status === 200 && enviados.length === antes && leadD1(KM)?.status === "confirmado", "d1: a marca confirmado: do KV também vale");
const KP = "pendente.kv@exemplo.com.br";
kv.dados.set("lead:" + KP, JSON.stringify({ email: KP, nome: "Pendente KV", origem: "espera.html", status: "pendente" }));
r = await inscreve({ email: KP, origem: "planos.html" });
ok(r.status === 200 && enviados.length === antes + 1 && leadD1(KP)?.nome === "Pendente KV" && leadD1(KP).origem === "espera.html",
   "d1: pendente no KV recebe link novo, com os campos e a origem do KV");

// leitura do KV que falha: a inscrição responde erro e não grava pendente por cima
const KF = "falha-leitura.kv@exemplo.com.br";
kv.dados.set("lead:" + KF, JSON.stringify({ email: KF, status: "confirmado", confirmado_em: "2026-09-24T07:39:00.000Z" }));
const getBom = kv.get;
kv.get = async () => { throw new Error("kv indisponível"); };
antes = enviados.length;
r = await inscreve({ email: KF });
kv.get = getBom;
ok(r.status === 502 && !leadD1(KF) && enviados.length === antes, "d1: leitura do KV falhou → erro, nada gravado nem enviado");
r = await inscreve({ email: KF });
ok(r.status === 200 && leadD1(KF)?.status === "confirmado" && enviados.length === antes, "d1: na nova tentativa, a confirmação do KV é recuperada");

// link do D1 já usado, com o KV fora do ar: 503 sem prometer que o link vale
kv.get = async () => { throw new Error("kv indisponível"); };
r = await worker.fetch(req("GET", "/confirm?token=" + t2), envD1);
kv.get = getBom;
html = await r.text();
ok(r.status === 503 && !/continua valendo/.test(html), "d1: falha ao conferir não promete que o link ainda vale");

// formulário sem JavaScript, binding ausente, token fora do formato
r = await worker.fetch(req("POST", "/signup", "email=sem-js.d1%40exemplo.com.br&_next=%2Fobrigado.html%3Flista%3Despera",
  "application/x-www-form-urlencoded"), envD1);
ok(r.status === 303 && leadD1("sem-js.d1@exemplo.com.br")?.status === "pendente", "d1: sem JavaScript grava e redireciona");
r = await worker.fetch(req("POST", "/signup", JSON.stringify({ email: "x@exemplo.com.br" })), { ...env, ARMAZENAMENTO: "d1" });
ok(r.status === 503, "d1 sem o binding DB: indisponível, sem fingir sucesso");
ok(await confirma("nao-hex") === 400, "d1: token fora do formato recusado");

// 11 · depois da troca para o Supabase
//      chave nova (sb_secret_…) vai só no apikey; a legada (JWT) vai também no Authorization
let cabecalhos = [];
const fetchCabecalhos = globalThis.fetch;
globalThis.fetch = async (u, o) => { if (String(u).includes("/rest/v1/rpc/")) cabecalhos.push(o.headers); return fetchCabecalhos(u, o); };
respostaRpc = { ok: true, token: "1".repeat(64) };
await worker.fetch(req("POST", "/signup", JSON.stringify({ email: "chave@exemplo.com.br" })), { ...env, SUPABASE_SERVICE_ROLE_KEY: "sb_secret_abc" });
await worker.fetch(req("POST", "/signup", JSON.stringify({ email: "chave@exemplo.com.br" })), { ...env, SUPABASE_SERVICE_ROLE_KEY: "eyJhbGciOi.x.y" });
globalThis.fetch = fetchCabecalhos;
ok(cabecalhos[0]?.apikey === "sb_secret_abc" && !cabecalhos[0]?.Authorization, "supabase: chave sb_secret_ vai só no apikey");
ok(cabecalhos[1]?.Authorization === "Bearer eyJhbGciOi.x.y", "supabase: chave JWT legada vai também no Authorization");

//      link enviado antes da troca (D1) continua confirmando quando o Supabase não o conhece
const envSupabase = { ...env, ARMAZENAMENTO: "supabase", DB: db, SIGNUPS: kv };
await inscreve({ email: "antes-da-troca@exemplo.com.br" });
const ta = linkDe(enviados.at(-1));
respostaRpc = { ok: false, error: "token_invalido" };
rpcs = [];
globalThis.fetch = async (u, o) => {
  if (String(u).endsWith("/rpc/importar_optin_confirmado")) { rpcs.push({ nome: "importar_optin_confirmado", args: JSON.parse(o.body) }); return new Response("{\"ok\":false,\"error\":\"x\"}", { status: 500 }); }
  return fetchBom(u, o);
};
r = await worker.fetch(req("GET", "/confirm?token=" + ta), envSupabase);
globalThis.fetch = fetchBom;
ok(r.status === 503 && leadD1("antes-da-troca@exemplo.com.br")?.status === "pendente" && linksDe("antes-da-troca@exemplo.com.br").length === 1,
   "supabase: se gravar no Supabase falhar, o link do D1 não é consumido");
rpcs = [];
globalThis.fetch = async (u, o) => String(u).endsWith("/rpc/importar_optin_confirmado")
  ? (rpcs.push({ nome: "importar_optin_confirmado", args: JSON.parse(o.body) }), new Response("{\"ok\":true}", { status: 200 }))
  : fetchBom(u, o);
r = await worker.fetch(req("GET", "/confirm?token=" + ta), envSupabase);
globalThis.fetch = fetchBom;
const importado = rpcs.find((x) => x.nome === "importar_optin_confirmado")?.args;
ok(r.status === 200 && leadD1("antes-da-troca@exemplo.com.br")?.status === "confirmado", "supabase: link do D1 enviado antes da troca confirma");
ok(importado?.p_email === "antes-da-troca@exemplo.com.br" && importado.p_confirmado_em && importado.p_origem,
   "supabase: e a confirmação vai para o crm_leads antes de consumir o link", JSON.stringify(importado));
r = await worker.fetch(req("GET", "/confirm?token=" + ta), envSupabase);
ok(r.status === 400, "supabase: e não vale duas vezes");
// link antigo do KV depois da troca também leva a confirmação ao Supabase
const tk5 = "9".repeat(64);
kv.dados.set("token:" + tk5, JSON.stringify({ email: "kv-apos-troca@exemplo.com.br" }));
kv.dados.set("lead:kv-apos-troca@exemplo.com.br", JSON.stringify({ email: "kv-apos-troca@exemplo.com.br", nome: "KV", status: "pendente",
  token: tk5, token_expira_em: new Date(Date.now() + 3600e3).toISOString() }));
rpcs = []; respostaRpc = { ok: false, error: "token_invalido" };
const rpcKV = async (u, o) => String(u).endsWith("/rpc/importar_optin_confirmado")
  ? (rpcs.push({ nome: "importar_optin_confirmado", args: JSON.parse(o.body) }), new Response("{\"ok\":true}", { status: 200 }))
  : fetchBom(u, o);
globalThis.fetch = rpcKV;
r = await worker.fetch(req("GET", "/confirm?token=" + tk5), envSupabase);
globalThis.fetch = fetchBom;
ok(r.status === 200 && rpcs.some((x) => x.args.p_email === "kv-apos-troca@exemplo.com.br" && x.args.p_nome === "KV"),
   "supabase: link antigo do KV também leva a confirmação ao crm_leads");
respostaRpc = { ok: true, email: "novo@exemplo.com.br" };
r = await worker.fetch(req("GET", "/confirm?token=" + "2".repeat(64)), envSupabase);
ok(r.status === 200, "supabase: link do próprio Supabase confirma sem passar pelo D1");

// versão em inglês do site: e-mail, link e página de confirmação em inglês
enviados = []; rpcs = []; respostaRpc = { ok: true, token: "b".repeat(64) };
r = await worker.fetch(req("POST", "/signup", JSON.stringify({ email: "en@exemplo.com", nome: "Ann", lang: "en" })), env);
ok(r.status === 200, "en: POST /signup aceita");
ok(enviados[0]?.subject === "Confirm your contact request — Trustio", "en: assunto em inglês", enviados[0]?.subject);
ok(/lang="en"/.test(enviados[0]?.html || "") && /Hi, Ann!/.test(enviados[0]?.html || "") && /Hi, Ann!/.test(enviados[0]?.text || ""),
   "en: corpo e texto em inglês");
ok((enviados[0]?.html || "").includes("https://api.trustio.com.br/confirm?token=" + "b".repeat(64) + "&amp;lang=en"),
   "en: link de confirmação leva o idioma");
ok((enviados[0]?.html || "").includes("https://trustio.com.br/en/privacidade.html"), "en: privacidade em inglês");

enviados = [];
r = await worker.fetch(req("POST", "/signup", JSON.stringify({ email: "pt@exemplo.com.br" })), env);
ok(enviados[0]?.subject.startsWith("Confirme") && !/lang=en/.test(enviados[0]?.html || ""), "sem idioma: continua em português");

enviados = [];
r = await worker.fetch(req("POST", "/signup",
  "email=sem-js.en%40exemplo.com&_next=" + encodeURIComponent("https://trustio.com.br/en/obrigado.html?lista=espera"),
  "application/x-www-form-urlencoded"), env);
ok(r.status === 303 && r.headers.get("location") === "https://trustio.com.br/en/obrigado.html?lista=espera",
   "en sem JavaScript: volta para o obrigado em inglês", r.headers.get("location"));
ok(enviados[0]?.subject.startsWith("Confirm your contact request"), "en sem JavaScript: idioma vem do _next");

r = await worker.fetch(req("POST", "/signup",
  "email=sem-js.en2%40exemplo.com&lang=en&_next=" + encodeURIComponent("https://evil.example/x"),
  "application/x-www-form-urlencoded"), env);
ok(r.headers.get("location") === "https://trustio.com.br/en/obrigado.html?lista=espera",
   "en: destino recusado cai no obrigado em inglês", r.headers.get("location"));

respostaRpc = { ok: true, email: "en@exemplo.com" };
r = await worker.fetch(req("GET", "/confirm?token=" + "b".repeat(64) + "&lang=en"), env);
html = await r.text();
ok(r.status === 200 && /Sign-up confirmed/.test(html) && /lang="en"/.test(html)
   && html.includes('href="https://trustio.com.br/en/planos.html#pessoal"') && html.includes('href="https://trustio.com.br/en/"'),
   "en: página de confirmação em inglês, com links para /en/");
respostaRpc = { ok: false, error: "token_expirado" };
r = await worker.fetch(req("GET", "/confirm?token=velho&lang=en"), env);
ok(r.status === 410 && /Link expired/.test(await r.text()), "en: link expirado em inglês");
r = await worker.fetch(req("GET", "/confirm?lang=en"), env);
ok(r.status === 400 && /Incomplete link/.test(await r.text()), "en: link incompleto em inglês");

// · afiliados: cadastro pendente, aviso de análise, aprovação pela equipe e link por e-mail
{
  const fetchAntes = globalThis.fetch;
  const envAf = { ...env, SUPABASE_ANON_KEY: "sb_publishable_x" };
  let chamadas = [], emails = [], resposta = { ok: true, nome: "Maria", status: "pendente", enviar: true }, resendStatus = 200, rpcStatus = 200;
  globalThis.fetch = async (u, o) => {
    u = String(u);
    if (u.includes("/rest/v1/rpc/")) {
      chamadas.push({ nome: u.split("/rpc/")[1], args: JSON.parse(o.body), headers: o.headers });
      return new Response(JSON.stringify(resposta), { status: rpcStatus });
    }
    if (u.includes("api.resend.com")) { emails.push(JSON.parse(o.body)); return new Response("{}", { status: resendStatus }); }
    throw new Error("fetch inesperado: " + u);
  };
  const corpo = (extra = {}) => JSON.stringify({ email: "Maria@Exemplo.com", nome: "Maria", canal: "YouTube", audiencia: "8 mil",
    whatsapp: "(11) 98765-4321", cpf: "529.982.247-25", pix_tipo: "email", pix: "maria@exemplo.com", ...extra });
  const cadastrar = (c) => worker.fetch(req("POST", "/afiliados", c), envAf);

  let r = await cadastrar(corpo());
  let d = await r.json();
  ok(r.status === 200 && d.ok && !("codigo" in d), "afiliados: 200 sem devolver o código");
  ok(chamadas[0]?.nome === "registrar_afiliado" && chamadas[0].args.p_email === "maria@exemplo.com"
     && chamadas[0].args.p_cpf === "52998224725" && chamadas[0].args.p_whatsapp === "5511987654321",
     "afiliados: RPC recebe e-mail minúsculo, CPF só dígitos e WhatsApp com 55", JSON.stringify(chamadas[0]?.args));
  ok(emails.length === 1 && /análise/.test(emails[0].subject + emails[0].html) && /30 minutos/.test(emails[0].html)
     && /100 vagas/.test(emails[0].html) && !/\?ref=/.test(emails[0].html),
     "afiliados: cadastro só avisa a análise (30 min, 100 vagas), sem link");

  emails = []; resposta = { ok: true, nome: "Maria", status: "pendente", enviar: false };
  r = await cadastrar(corpo());
  ok(r.status === 200 && emails.length === 0, "afiliados: dentro de 5 min não reenvia, mas responde igual");

  chamadas = [];
  for (const [extra, erro] of [[{ cpf: "111.111.111-11" }, "cpf_invalido"], [{ cpf: "52998224724" }, "cpf_invalido"],
    [{ whatsapp: "123" }, "whatsapp_invalido"], [{ pix_tipo: "boleto" }, "pix_tipo_invalido"], [{ pix: " " }, "pix_ausente"],
    [{ canal: "TV" }, "canal_invalido"], [{ email: "x" }, "email_invalido"], [{ nome: "" }, "nome_ausente"]]) {
    r = await cadastrar(corpo(extra));
    d = await r.json();
    ok(r.status === 400 && d.error === erro, "afiliados: recusa " + erro, JSON.stringify(extra));
  }
  ok(chamadas.length === 0, "afiliados: dados inválidos não chegam ao banco");
  for (const [entrada, esperado] of [["+55 (11) 98765-4321", "5511987654321"], ["011 98765-4321", "5511987654321"], ["(11) 3265-4321", "551132654321"]]) {
    chamadas = [];
    await cadastrar(corpo({ whatsapp: entrada }));
    ok(chamadas[0]?.args.p_whatsapp === esperado, "afiliados: WhatsApp " + entrada + " vira " + esperado, chamadas[0]?.args.p_whatsapp);
  }
  r = await cadastrar(corpo({ whatsapp: "119876543210" }));
  ok(r.status === 400 && (await r.json()).error === "whatsapp_invalido", "afiliados: 12 dígitos sem 55 é recusado");

  chamadas = []; emails = []; resposta = { ok: true, nome: "Maria", status: "pendente", enviar: true }; resendStatus = 500;
  r = await cadastrar(corpo());
  ok(r.status === 502 && chamadas.some((c) => c.nome === "desfazer_recebido_afiliado"), "afiliados: Resend falhou → 502 e libera reenvio");
  resendStatus = 200;

  chamadas = [];
  r = await cadastrar(corpo({ _honey: "robo" }));
  ok(r.status === 200 && chamadas.length === 0, "afiliados: honeypot não grava");

  // aprovação
  const ID = "3f2504e0-4f89-11d3-9a0c-0305e82c3301";
  const aprovar = (corpoA, token = "jwt-da-equipe", e = envAf) => worker.fetch(new Request("https://api.trustio.com.br/afiliados/aprovar", {
    method: "POST", headers: { origin: "https://trustio.com.br", "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) },
    body: corpoA,
  }), e);
  r = await aprovar(JSON.stringify({ id: ID }), "");
  ok(r.status === 401, "aprovar: sem token → 401");
  r = await aprovar(JSON.stringify({ id: "1; drop" }));
  ok(r.status === 400, "aprovar: id inválido → 400");

  chamadas = []; emails = []; resposta = { ok: true, email: "maria@exemplo.com", nome: "Maria", codigo: "MARIA482", whatsapp: "11987654321" };
  r = await aprovar(JSON.stringify({ id: ID }));
  d = await r.json();
  ok(chamadas[0]?.nome === "aprovar_afiliado" && chamadas[0].headers.Authorization === "Bearer jwt-da-equipe"
     && chamadas[0].headers.apikey === "sb_publishable_x", "aprovar: banco chamado com o token de quem aprovou, não a chave de serviço");
  ok(r.status === 200 && d.email_enviado && d.link === "https://trustio.com.br/?ref=MARIA482" && d.whatsapp === "11987654321",
     "aprovar: devolve link e WhatsApp ao CRM");
  ok(emails.length === 1 && emails[0].to[0] === "maria@exemplo.com" && emails[0].html.includes("https://trustio.com.br/?ref=MARIA482")
     && emails[0].text.includes("MARIA482"), "aprovar: e-mail leva o link ?ref=CODIGO e o código");

  resposta = { ok: false, error: "vagas_esgotadas", vagas: 100 };
  r = await aprovar(JSON.stringify({ id: ID }));
  ok(r.status === 409 && (await r.json()).error === "vagas_esgotadas", "aprovar: 101ª vaga → 409");
  resposta = { ok: false, error: "somente_equipe" };
  r = await aprovar(JSON.stringify({ id: ID }));
  ok(r.status === 403, "aprovar: quem não é equipe → 403");
  rpcStatus = 401;
  r = await aprovar(JSON.stringify({ id: ID }));
  ok(r.status === 401, "aprovar: token vencido → 401");
  rpcStatus = 200;

  emails = []; resposta = { ok: true, email: "m@e.com", nome: "M", codigo: "M001", whatsapp: "11987654321" }; resendStatus = 500;
  r = await aprovar(JSON.stringify({ id: ID }));
  d = await r.json();
  ok(r.status === 200 && d.ok && d.email_enviado === false, "aprovar: e-mail falhou → aprovado, CRM avisa para reenviar");
  resendStatus = 200;

  r = await worker.fetch(new Request("https://api.trustio.com.br/afiliados/aprovar", { method: "OPTIONS", headers: { origin: "https://trustio.com.br" } }), envAf);
  ok(/authorization/.test(r.headers.get("access-control-allow-headers") || ""), "CORS aceita o cabeçalho Authorization");

  r = await worker.fetch(req("POST", "/afiliados", corpo()), { ...envAf, RESEND_API_KEY: "" });
  ok(r.status === 503, "afiliados: sem Resend configurada → 503");
  globalThis.fetch = fetchAntes;
}

// · Stripe: cupom na aprovação, webhook assinado gera comissão, WhatsApp automático
{
  const { createHmac } = await import("node:crypto");
  const fetchAntes = globalThis.fetch;
  const envS = { ...env, SUPABASE_ANON_KEY: "pk", STRIPE_SECRET_KEY: "rk_test", STRIPE_WEBHOOK_SECRET: "whsec_teste",
    EVOLUTION_URL: "https://evo.exemplo", EVOLUTION_INSTANCE: "trustio", EVOLUTION_API_KEY: "evo-chave" };
  let rpcs = [], stripeReq = [], zaps = [], emails = [], respostas = {}, promoTomados = new Set(["LUISC10"]);
  globalThis.fetch = async (u, o = {}) => {
    u = String(u);
    if (u.includes("/rest/v1/rpc/")) {
      const nome = u.split("/rpc/")[1];
      const args = JSON.parse(o.body);
      rpcs.push({ nome, args });
      const r = typeof respostas[nome] === "function" ? respostas[nome](args) : respostas[nome];
      return new Response(JSON.stringify(r ?? { ok: true }), { status: 200 });
    }
    if (u.includes("api.stripe.com")) {
      stripeReq.push({ u, metodo: o.method, corpo: o.body ? Object.fromEntries(new URLSearchParams(o.body)) : null, versao: o.headers["Stripe-Version"] });
      if (u.includes("/coupons/AFILIADOS10")) return new Response(JSON.stringify({ id: "AFILIADOS10" }), { status: 200 });
      if (u.endsWith("/promotion_codes")) {
        const code = new URLSearchParams(o.body).get("code");
        if (promoTomados.has(code)) return new Response(JSON.stringify({ error: { message: "An active promotion code with `code: " + code + "` already exists." } }), { status: 400 });
        return new Response(JSON.stringify({ id: "promo_" + code }), { status: 200 });
      }
      if (u.includes("/checkout/sessions/")) return new Response(JSON.stringify(respostas.sessao), { status: 200 });
      if (u.includes("/invoices/in_1")) return new Response(JSON.stringify({ id: "in_1", subscription: "sub_1" }), { status: 200 });
      if (u.includes("/invoices/")) return new Response(JSON.stringify({ error: { message: "sem permissão" } }), { status: 403 });
    }
    if (u.includes("evo.exemplo")) { zaps.push({ u, corpo: JSON.parse(o.body), apikey: o.headers.apikey }); return new Response("{}", { status: 201 }); }
    if (u.includes("api.resend.com")) { emails.push(JSON.parse(o.body)); return new Response("{}", { status: 200 }); }
    throw new Error("fetch inesperado: " + u);
  };

  // aprovação cria o cupom pulando o que já existe na Stripe
  const ID = "3f2504e0-4f89-11d3-9a0c-0305e82c3301";
  respostas.aprovar_afiliado = { ok: true, id: ID, email: "luis@x.com", nome: "Luis Costa", codigo: "LUIS123", cupom: null,
    whatsapp: "11987654321", candidatos: ["LUISC10", "LUISCO10", "LUISCOS10"] };
  respostas.cupom_livre = true;
  respostas.definir_cupom_afiliado = { ok: true };
  let r = await worker.fetch(new Request("https://api.trustio.com.br/afiliados/aprovar", { method: "POST",
    headers: { origin: "https://trustio.com.br", "content-type": "application/json", authorization: "Bearer jwt" }, body: JSON.stringify({ id: ID }) }), envS);
  let d = await r.json();
  ok(d.ok && d.cupom === "LUISCO10" && d.link === "https://trustio.com.br/?ref=LUISCO10", "aprovar: cria cupom (pula LUISC10 já existente) e o link usa o cupom", JSON.stringify(d));
  const promo = stripeReq.filter((x) => x.u.endsWith("/promotion_codes")).pop();
  ok(promo?.corpo.coupon === "AFILIADOS10" && promo.corpo["metadata[afiliado_id]"] === ID && promo.corpo["restrictions[first_time_transaction]"] === "true"
     && promo.versao === "2024-06-20", "aprovar: promoção de 10% na 1ª compra, ligada ao afiliado, API com versão fixa");
  ok(rpcs.some((x) => x.nome === "definir_cupom_afiliado" && x.args.p_cupom === "LUISCO10" && x.args.p_promo_id === "promo_LUISCO10"), "aprovar: grava cupom e promoção no banco");
  ok(d.whatsapp_enviado && zaps[0]?.corpo.number === "5511987654321" && zaps[0].corpo.text.includes("LUISCO10") && zaps[0].apikey === "evo-chave",
     "aprovar: WhatsApp automático com link e cupom");
  ok(emails.at(-1)?.html.includes("?ref=LUISCO10") && emails.at(-1).html.includes("LUISCO10"), "aprovar: e-mail com link e cupom");

  // webhook
  const assinar = (corpo, segredo = "whsec_teste", t = Math.floor(Date.now() / 1000)) =>
    `t=${t},v1=${createHmac("sha256", segredo).update(`${t}.${corpo}`).digest("hex")}`;
  const hook = (corpo, assinatura) => worker.fetch(new Request("https://api.trustio.com.br/stripe/webhook", {
    method: "POST", headers: { "content-type": "application/json", "stripe-signature": assinatura }, body: corpo }), envS);
  const evento = JSON.stringify({ id: "evt_1", type: "checkout.session.completed", data: { object: { id: "cs_1", payment_status: "paid" } } });
  respostas.sessao = { id: "cs_1", client_reference_id: "LUISCO10", amount_subtotal: 79000, amount_total: 71100, customer_details: { email: "cliente@y.com" },
    payment_intent: "pi_1", line_items: { data: [{ price: { id: "price_anual" } }] },
    payment_link: "plink_anual", metadata: { tier: "anual" }, subscription: "sub_1", customer: { id: "cus_1" },
    total_details: { breakdown: { discounts: [{ discount: { promotion_code: "promo_OUTRO10" } }] } } };
  respostas.stripe_ativar_compra = { ok: true, ativado: true, pendente: false, tier: "anual" };
  respostas.registrar_comissao = { ok: true, registrada: true, valor_comissao: 20000, valor_venda: 79000,
    afiliado: { nome: "Luis Costa", email: "luis@x.com", whatsapp: "11987654321" } };

  rpcs = [];
  r = await hook(evento, "t=1,v1=errada");
  ok(r.status === 400, "webhook: assinatura inválida → 400");
  r = await hook(evento, assinar(evento, "whsec_outro"));
  ok(r.status === 400, "webhook: segredo errado → 400");
  r = await hook(evento, assinar(evento, "whsec_teste", Math.floor(Date.now() / 1000) - 3600));
  ok(r.status === 400, "webhook: assinatura velha (replay) → 400");
  ok(!rpcs.length, "webhook: sem assinatura válida, nem comissão nem trial_activated");

  rpcs = []; zaps = []; emails = [];
  r = await hook(evento, assinar(evento));
  d = await r.json();
  const rc = rpcs.find((x) => x.nome === "registrar_comissao")?.args;
  ok(r.status === 200 && d.registrada, "webhook: assinatura válida → comissão registrada");
  ok(rc?.p_evento === "evt_1" && rc.p_sessao === "cs_1" && rc.p_ref === "LUISCO10" && rc.p_promo_id === "promo_OUTRO10"
     && rc.p_valor_venda === 79000 && rc.p_price_id === "price_anual" && rc.p_email_comprador === "cliente@y.com",
     "webhook: manda ao banco link, cupom usado, valor de tabela e comprador", JSON.stringify(rc));
  const tr = rpcs.find((x) => x.nome === "registrar_trial_activated")?.args;
  const lib = rpcs.find((x) => x.nome === "stripe_ativar_compra")?.args;
  ok(lib?.p_sessao === "cs_1" && lib.p_email === "cliente@y.com" && lib.p_payment_link === "plink_anual" && lib.p_tier === "anual"
     && lib.p_subscription === "sub_1" && lib.p_customer === "cus_1" && lib.p_payment_intent === "pi_1" && lib.p_valor_centavos === 71100,
     "webhook: libera o plano pelo link de pagamento, com assinatura, cliente e pagamento para cancelar/reembolsar", JSON.stringify(lib));
  ok(d.liberado === true, "webhook: resposta diz que liberou");
  ok(rpcs.map((x) => x.nome).join() === "stripe_ativar_compra,registrar_comissao,registrar_trial_activated"
     && tr?.p_sessao === "cs_1" && tr.p_price_id === "price_anual" && tr.p_valor_centavos === 71100 && tr.p_email_comprador === "cliente@y.com",
     "webhook: libera, registra a comissão e depois trial_activated (sessão, preço, valor pago) para o funil", JSON.stringify(tr));
  ok(emails.some((e) => e.to[0] === "luis@x.com" && /R\$\s?200,00/.test(e.subject)) && zaps.some((z) => /R\$\s?200,00/.test(z.corpo.text)),
     "webhook: afiliado avisado da comissão por e-mail e WhatsApp");

  const outro = JSON.stringify({ id: "evt_2", type: "invoice.paid", data: { object: {} } });
  rpcs = [];
  r = await hook(outro, assinar(outro));
  ok(r.status === 200 && !rpcs.length, "webhook: renovação (invoice.paid) não paga comissão de novo");

  respostas.registrar_comissao = { ok: true, registrada: false, motivo: "sem_afiliado" };
  zaps = []; emails = []; rpcs = [];
  r = await hook(evento, assinar(evento));
  ok(r.status === 200 && !zaps.length && !emails.length, "webhook: venda sem afiliado → 200, ninguém avisado");
  ok(rpcs.some((x) => x.nome === "registrar_trial_activated" && x.args.p_sessao === "cs_1"),
     "webhook: venda sem afiliado também vira trial_activated no funil");

  const fetchMock = globalThis.fetch;
  rpcs = [];
  globalThis.fetch = (u, o) => String(u).includes("/rpc/registrar_comissao") ? Promise.resolve(new Response("erro", { status: 500 })) : fetchMock(u, o);
  r = await hook(evento, assinar(evento));
  ok(r.status === 500, "webhook: banco fora do ar → 500 (a Stripe tenta de novo)");
  ok(!rpcs.some((x) => x.nome === "registrar_trial_activated"), "webhook: comissão falhou → trial_activated espera o reenvio da Stripe");
  rpcs = [];
  globalThis.fetch = (u, o) => String(u).includes("/rpc/stripe_ativar_compra") ? Promise.resolve(new Response("erro", { status: 500 })) : fetchMock(u, o);
  r = await hook(evento, assinar(evento));
  ok(r.status === 500 && !rpcs.some((x) => x.nome === "registrar_comissao"),
     "webhook: liberação falhou → 500 antes da comissão (o reenvio libera e ainda avisa o afiliado)");
  globalThis.fetch = fetchMock;

  // pagamento confirmado depois (Pix/boleto): mesmo caminho da compra
  const assincrono = JSON.stringify({ id: "evt_a", type: "checkout.session.async_payment_succeeded", data: { object: { id: "cs_1", payment_status: "paid" } } });
  rpcs = [];
  r = await hook(assincrono, assinar(assincrono));
  ok(r.status === 200 && rpcs[0]?.nome === "stripe_ativar_compra", "webhook: pagamento assíncrono confirmado também libera");

  // assinatura: cancelada no fim do período, desfeita, encerrada
  const agoraS = Math.floor(Date.now() / 1000);
  const subEv = (type, sub) => JSON.stringify({ id: "evt_s", type, created: agoraS, data: { object: { id: "sub_1", ...sub } } });
  const enviaSub = async (type, sub) => { rpcs = []; const c = subEv(type, sub); const resp = await hook(c, assinar(c));
    return { status: resp.status, args: rpcs.find((x) => x.nome === "stripe_atualizar_assinatura")?.args }; };
  let s1 = await enviaSub("customer.subscription.updated", { status: "active", cancel_at_period_end: true, current_period_end: agoraS + 864000 });
  ok(s1.status === 200 && s1.args?.p_fim === new Date((agoraS + 864000) * 1000).toISOString() && s1.args.p_encerrar === false
     && s1.args.p_evento_em === new Date(agoraS * 1000).toISOString(), "webhook: cancelamento agendado → acesso até o fim do período", JSON.stringify(s1.args));
  s1 = await enviaSub("customer.subscription.updated", { status: "active", cancel_at_period_end: true, items: { data: [{ current_period_end: agoraS + 99 }] } });
  ok(s1.args?.p_fim === new Date((agoraS + 99) * 1000).toISOString(), "webhook: fim do período no item (API nova) também vale");
  s1 = await enviaSub("customer.subscription.updated", { status: "active", cancel_at_period_end: false });
  ok(s1.args?.p_fim === null && s1.args.p_encerrar === false, "webhook: cancelamento desfeito → volta a valer sem data");
  s1 = await enviaSub("customer.subscription.deleted", { status: "canceled", ended_at: agoraS });
  ok(s1.args?.p_encerrar === true && s1.args.p_fim === new Date(agoraS * 1000).toISOString(), "webhook: assinatura encerrada → acaba");
  s1 = await enviaSub("customer.subscription.updated", { status: "unpaid" });
  ok(s1.args?.p_encerrar === false && !!s1.args.p_fim, "webhook: fatura em aberto (unpaid) suspende sem encerrar: volta se pagar");
  s1 = await enviaSub("customer.subscription.updated", { status: "incomplete" });
  ok(s1.status === 200 && !s1.args, "webhook: assinatura incompleta não mexe no acesso");

  // reembolso
  const reemb = (charge) => JSON.stringify({ id: "evt_r", type: "charge.refunded", data: { object: { id: "ch_1", ...charge } } });
  rpcs = [];
  let c1 = reemb({ refunded: true, payment_intent: "pi_1", customer: "cus_1" });
  r = await hook(c1, assinar(c1));
  const rr = rpcs.find((x) => x.nome === "stripe_reembolso")?.args;
  ok(r.status === 200 && rr?.p_payment_intent === "pi_1" && rr.p_subscription === null && !("p_customer" in rr),
     "webhook: reembolso total de passe corta pela compra", JSON.stringify(rr));
  ok(!rpcs.some((x) => x.nome === "estornar_pacote_kimi"),
     "webhook: sem KIMI_PAYMENT_LINK nem KIMI_PRICE_ID, o reembolso não chama o banco do Kimi");
  rpcs = [];
  c1 = reemb({ refunded: true, payment_intent: "pi_ren", customer: "cus_1", invoice: "in_1" });
  r = await hook(c1, assinar(c1));
  ok(r.status === 200 && rpcs.find((x) => x.nome === "stripe_reembolso")?.args.p_subscription === "sub_1",
     "webhook: reembolso de cobrança de assinatura acha a assinatura pela fatura");
  rpcs = [];
  c1 = reemb({ refunded: true, payment_intent: "pi_ren", invoice: "in_negada" });
  r = await hook(c1, assinar(c1));
  ok(r.status === 500 && !rpcs.length, "webhook: sem ler a fatura → 500, a Stripe tenta de novo (não corta às cegas)");
  rpcs = [];
  c1 = reemb({ refunded: false, amount_refunded: 500, payment_intent: "pi_1" });
  r = await hook(c1, assinar(c1));
  ok(r.status === 200 && !rpcs.length, "webhook: reembolso parcial não corta o acesso");
  globalThis.fetch = (u, o) => String(u).includes("/rpc/stripe_reembolso") ? Promise.resolve(new Response("erro", { status: 500 })) : fetchMock(u, o);
  c1 = reemb({ refunded: true, payment_intent: "pi_1" });
  r = await hook(c1, assinar(c1));
  ok(r.status === 500, "webhook: banco fora do ar no reembolso → 500 (a Stripe tenta de novo)");
  globalThis.fetch = fetchMock;
  globalThis.fetch = (u, o) => String(u).includes("/rpc/registrar_trial_activated") ? Promise.resolve(new Response("nao existe", { status: 404 })) : fetchMock(u, o);
  r = await hook(evento, assinar(evento));
  ok(r.status === 200, "webhook: falha ao gravar trial_activated não derruba a venda (200, sem reenvio)");
  globalThis.fetch = fetchMock;

  r = await worker.fetch(req("GET", "/saude"), envS);
  d = await r.json();
  ok(d.afiliados?.stripe && d.afiliados.stripe_webhook && d.afiliados.whatsapp, "/saude mostra Stripe, webhook e WhatsApp configurados");

  // Pacote do Kimi: o link configurado credita 50; outro link e moeda que não é usd não creditam.
  const envKimi = { ...envS, KIMI_PAYMENT_LINK: "plink_kimi", KIMI_PRICE_ID: "price_kimi" };
  respostas.sessao = { id: "cs_k", currency: "usd", payment_link: "plink_kimi", amount_total: 1000,
    customer_details: { email: "pessoa@exemplo.com" }, payment_intent: "pi_k",
    line_items: { data: [{ price: { id: "price_kimi" } }] } };
  respostas.creditar_pacote_kimi = { ok: true, creditado: true, saldo_pacote: 50 };
  respostas.stripe_ativar_compra = { ok: true, ativado: false, motivo: "fora_da_liberacao_automatica" };
  const evKimi = JSON.stringify({ id: "evt_k", type: "checkout.session.completed", data: { object: { id: "cs_k", payment_status: "paid" } } });
  rpcs = [];
  r = await worker.fetch(new Request("https://api.trustio.com.br/stripe/webhook", {
    method: "POST", headers: { "content-type": "application/json", "stripe-signature": assinar(evKimi) }, body: evKimi }), envKimi);
  d = await r.json();
  const ck = rpcs.find((x) => x.nome === "creditar_pacote_kimi")?.args;
  ok(r.status === 200 && d.kimi_creditado === true && ck?.p_sessao === "cs_k" && ck.p_email === "pessoa@exemplo.com"
     && ck.p_quantidade === 50 && ck.p_price_id === "price_kimi" && ck.p_payment_link === "plink_kimi",
     "webhook: pacote do Kimi credita 50 pelo link configurado", JSON.stringify(ck));
  ok(rpcs[0]?.nome === "creditar_pacote_kimi", "webhook: o crédito do Kimi acontece antes da liberação do plano");
  ok(!rpcs.some((x) => x.nome === "registrar_trial_activated"),
     "webhook: o pacote de US$ 10 não vira assinatura do chat");

  respostas.sessao = { ...respostas.sessao, currency: "brl", payment_link: "plink_outro",
    line_items: { data: [{ price: { id: "price_outro" } }] } };
  const evOutro = JSON.stringify({ id: "evt_o", type: "checkout.session.completed", data: { object: { id: "cs_k", payment_status: "paid" } } });
  rpcs = [];
  r = await worker.fetch(new Request("https://api.trustio.com.br/stripe/webhook", {
    method: "POST", headers: { "content-type": "application/json", "stripe-signature": assinar(evOutro) }, body: evOutro }), envKimi);
  ok(r.status === 200 && !rpcs.some((x) => x.nome === "creditar_pacote_kimi"), "webhook: compra que não é o pacote do Kimi não credita");

  respostas.estornar_pacote_kimi = { ok: true, estornado: true, saldo_pacote: 0 };
  const evReemb = JSON.stringify({ id: "evt_rk", type: "charge.refunded", data: { object: { id: "ch_k", refunded: true, payment_intent: "pi_k" } } });
  rpcs = [];
  r = await worker.fetch(new Request("https://api.trustio.com.br/stripe/webhook", {
    method: "POST", headers: { "content-type": "application/json", "stripe-signature": assinar(evReemb) }, body: evReemb }), envKimi);
  d = await r.json();
  ok(r.status === 200 && d.kimi_estornado === true && rpcs.some((x) => x.nome === "estornar_pacote_kimi" && x.args.p_payment_intent === "pi_k"),
     "webhook: reembolso total do pacote estorna as perguntas do Kimi");

  const fetchComKimi = globalThis.fetch;
  globalThis.fetch = (u, o) => String(u).includes("/rpc/estornar_pacote_kimi")
    ? Promise.resolve(new Response('{"code":"PGRST202","message":"Could not find the function public.estornar_pacote_kimi"}', { status: 404 }))
    : fetchComKimi(u, o);
  const evSemFuncao = JSON.stringify({ id: "evt_rf", type: "charge.refunded", data: { object: { id: "ch_f", refunded: true, payment_intent: "pi_plano" } } });
  rpcs = [];
  r = await worker.fetch(new Request("https://api.trustio.com.br/stripe/webhook", {
    method: "POST", headers: { "content-type": "application/json", "stripe-signature": assinar(evSemFuncao) }, body: evSemFuncao }), envKimi);
  d = await r.json();
  ok(r.status === 200 && d.ok === true && rpcs.some((x) => x.nome === "stripe_reembolso"),
     "webhook: função do Kimi ainda não existe e o reembolso do plano segue");
  globalThis.fetch = fetchComKimi;

  globalThis.fetch = fetchAntes;
}

console.log(falhas ? `\n${falhas} FALHA(S)` : "\ntodos os casos passaram");
process.exit(falhas ? 1 : 0);
