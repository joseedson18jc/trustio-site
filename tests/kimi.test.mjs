// Rota do Kimi, o erro kimi_limit e o casamento da compra de US$ 10 com a config da Stripe.
import assert from "node:assert/strict";
import { respostaLimiteKimi, rotaDoKimi, mensagemLimiteKimi, MODELO_PUBLICO_KIMI, ROTULO_KIMI, KIMI_LIMITE_DIARIO } from "../supabase/functions/chat/kimi.ts";
import { argsDoPacoteKimi, compraEhPacoteKimi } from "../worker/src/kimi.js";

let n = 0;
const t = (name, fn) => { fn(); n++; console.log("ok -", name); };

t("rota: sem modelo, ou off, não oferece o Kimi", () => {
  assert.equal(rotaDoKimi({ KIMI_MODEL: "", TESTE_LLM_API_KEY: "k" }), null);
  assert.equal(rotaDoKimi({ KIMI_MODEL: "off", TESTE_LLM_API_KEY: "k" }), null);
});

t("rota: só o id técnico usa o mesmo parceiro do GLM", () => {
  const r = rotaDoKimi({ KIMI_MODEL: "kimi-k3", TESTE_LLM_API_KEY: "chave", TESTE_LLM_BASE_URL: "https://api.venice.ai/api/v1/" });
  assert.deepEqual(r, { base: "https://api.venice.ai/api/v1", chave: "chave", modelo: "kimi-k3", venice: true });
});

t("rota: chave e URL próprias vencem o parceiro; URL pela metade não cai no parceiro", () => {
  const r = rotaDoKimi({
    KIMI_MODEL: "moonshot/kimi", KIMI_API_KEY: "kk", KIMI_BASE_URL: "https://api.exemplo.com/v1/",
    TESTE_LLM_API_KEY: "venice",
  });
  assert.equal(r.base, "https://api.exemplo.com/v1");
  assert.equal(r.chave, "kk");
  assert.equal(r.venice, false);
  assert.equal(rotaDoKimi({ KIMI_MODEL: "moonshot/kimi", KIMI_API_KEY: "kk", TESTE_LLM_API_KEY: "venice" }), null);
});

t("erro: código kimi_limit, mensagem em português e o saldo", () => {
  const corpo = respostaLimiteKimi({ restantes: 0, restantes_diarios: 0, saldo_pacote: 0, limite_diario: 50 }, "https://buy.stripe.com/teste");
  assert.equal(corpo.error, "kimi_limit");
  assert.match(corpo.message, /50 perguntas de hoje/);
  assert.match(corpo.message, /US\$ 10/);
  assert.equal(corpo.message, mensagemLimiteKimi());
  assert.equal(corpo.compra_url, "https://buy.stripe.com/teste");
  assert.equal(corpo.pacote, 50);
  assert.equal(corpo.preco_usd, 10);
  assert.equal(respostaLimiteKimi({}).compra_url, undefined);
  assert.equal(MODELO_PUBLICO_KIMI, "trustio-kimi");
  assert.equal(ROTULO_KIMI, "Kimi K3.1 Pro Abliterated");
  assert.equal(KIMI_LIMITE_DIARIO, 50);
});

const sessao = (extra) => ({
  id: "cs_k", currency: "usd", payment_link: "plink_kimi",
  customer_details: { email: "pessoa@exemplo.com" }, payment_intent: "pi_k",
  line_items: { data: [{ price: { id: "price_kimi" } }] },
  ...extra,
});

t("compra: só credita link ou price id configurados, em usd", () => {
  const env = { KIMI_PAYMENT_LINK: "plink_kimi", KIMI_PRICE_ID: "price_kimi" };
  assert.equal(compraEhPacoteKimi(sessao(), env), true);
  assert.equal(compraEhPacoteKimi(sessao({ payment_link: "plink_outro", line_items: { data: [{ price: { id: "price_outro" } }] } }), env), false);
  assert.equal(compraEhPacoteKimi(sessao({ currency: "brl" }), env), false);
  assert.equal(compraEhPacoteKimi(sessao(), {}), false);
  assert.equal(compraEhPacoteKimi(sessao({ payment_link: { id: "plink_kimi" } }), { KIMI_PAYMENT_LINK: "plink_a, plink_kimi" }), true);
});

t("compra: os argumentos do crédito trazem a sessão e 50 perguntas", () => {
  const args = argsDoPacoteKimi(sessao(), { KIMI_PRICE_ID: "price_kimi" }, "evt_1");
  assert.equal(args.p_email, "pessoa@exemplo.com");
  assert.equal(args.p_sessao, "cs_k");
  assert.equal(args.p_evento, "evt_1");
  assert.equal(args.p_price_id, "price_kimi");
  assert.equal(args.p_quantidade, 50);
  assert.equal(argsDoPacoteKimi(sessao({ currency: "brl" }), { KIMI_PRICE_ID: "price_kimi" }, "evt_1"), null);
});

console.log(`${n} testes ok`);
