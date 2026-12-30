// Testes do chat no provedor parceiro (supabase/functions/chat/parceiro.ts): troca de modelo, identidade,
// fontes da busca, regras de imagem e o pedido de imagem (sem marca d'água, sem EXIF, filtro sempre ligado).
import assert from "node:assert/strict";
import {
  KIMI_UNCENSORED_LIMITE_DIARIO_PADRAO, KIMI_UNCENSORED_MODELO_TECNICO, MODELO_PUBLICO_GLM,
  MODELO_PUBLICO_KIMI_UNCENSORED, MODELO_PUBLICO_PADRAO, PACOTE_GLM, PADRAO_BASE_URL, PADRAO_MODELO_TECNICO,
  ROTULO_KIMI_UNCENSORED, assinaturaPermiteImagem, caminhoValido, citacoesDoParceiro, corpoDaImagem, gerarImagem,
  identidade, imagemProibida, modeloDoParceiro, modelosDoParceiro, pacotePermiteGlm, respostaDaImagem,
  rotaDoKimiUncensored, rotaDoPadrao, semBlocoDeImagem,
} from "../supabase/functions/chat/parceiro.ts";
import { MODELO_PUBLICO_KIMI, ROTULO_KIMI, ROTULO_PADRAO } from "../supabase/functions/chat/kimi.ts";
import { escolhaPermitida } from "../supabase/functions/chat/modelos.ts";

let n = 0;
const t = async (name, fn) => { await fn(); n++; console.log("ok -", name); };
const ids = { padrao: "tecnico-padrao", glm: "tecnico-glm", kimi: "tecnico-kimi" };

await t("lista: padrão primeiro; GLM do pacote Cybersecurity Max, trancado sem o pacote, e só se ligado", () => {
  const lista = modelosDoParceiro(true);
  assert.deepEqual(lista.map((m) => m.id), [MODELO_PUBLICO_PADRAO, MODELO_PUBLICO_GLM]);
  assert.equal(lista[0].padrao, true);
  assert.equal(lista[0].rotulo, ROTULO_PADRAO);
  assert.deepEqual({ a: lista[1].assinante, p: lista[1].pacote, l: lista[1].liberado, r: lista[1].rotulo },
    { a: true, p: PACOTE_GLM, l: false, r: "GLM 5.3 Cybersecurity Max" });
  assert.equal(modelosDoParceiro(true, true)[1].liberado, true);
  assert.equal(lista[0].liberado, undefined, "o padrão não tem cadeado");
  assert.deepEqual(modelosDoParceiro(false).map((m) => m.id), [MODELO_PUBLICO_PADRAO]);
});

await t("lista: o Kimi entra por último, marcado como o mais poderoso e o mais caro, com o saldo", () => {
  const lista = modelosDoParceiro(true, false, { ligado: true, restantes: 42, saldoPacote: 10, compraUrl: "https://buy.stripe.com/kimi" });
  const kimi = lista[2];
  assert.equal(kimi.id, MODELO_PUBLICO_KIMI);
  assert.equal(kimi.rotulo, ROTULO_KIMI);
  assert.equal(kimi.mais_poderoso, true);
  assert.equal(kimi.mais_caro, true);
  assert.equal(kimi.assinante, undefined, "a cota do Kimi é da conta, não de um pacote");
  assert.equal(kimi.restantes, 42);
  assert.equal(kimi.saldo_pacote, 10);
  assert.equal(kimi.compra_url, "https://buy.stripe.com/kimi");
  assert.equal(modelosDoParceiro(true, false, { ligado: false }).some((m) => m.id === MODELO_PUBLICO_KIMI), false);
});

await t("GLM: qualquer compra do pacote em vigor (passe, mensal ou anual); chat comum ou vencido não", () => {
  const agora = new Date("2026-12-10T12:00:00Z");
  const max = { produtos: ["chat", "glm"], dias: null, inicio: "2026-12-01T00:00:00Z", fim: null };
  assert.equal(pacotePermiteGlm([max], agora), true, "mensal ou anual");
  assert.equal(pacotePermiteGlm([{ ...max, dias: 7, fim: "2026-12-12T00:00:00Z" }], agora), true, "passe de 7 dias em vigor");
  assert.equal(pacotePermiteGlm([{ ...max, dias: 7, fim: "2026-12-08T00:00:00Z" }], agora), false, "passe vencido");
  assert.equal(pacotePermiteGlm([{ ...max, produtos: ["chat"] }], agora), false, "só o chat mensal");
  assert.equal(pacotePermiteGlm([{ ...max, produtos: ["chat", "agentio"] }], agora), false, "combo");
  assert.equal(pacotePermiteGlm([{ ...max, encerrado_motivo: "reembolso" }], agora), false, "reembolsado");
  assert.equal(pacotePermiteGlm([], agora), false);
});

await t("escolha: teste grátis não usa o GLM nem forçando o id; assinante usa", () => {
  const lista = modelosDoParceiro(true);
  assert.equal(escolhaPermitida(lista, MODELO_PUBLICO_GLM, false), null);
  assert.equal(escolhaPermitida(lista, MODELO_PUBLICO_GLM, true), MODELO_PUBLICO_GLM);
  assert.equal(escolhaPermitida(lista, "trustio-flash", true), null);
});

await t("modelo técnico: GLM só com texto; com foto ou sem escolha, o padrão; o público nunca é o técnico", () => {
  assert.deepEqual(modeloDoParceiro(MODELO_PUBLICO_GLM, ids, false), { tecnico: "tecnico-glm", publico: MODELO_PUBLICO_GLM });
  assert.deepEqual(modeloDoParceiro(MODELO_PUBLICO_GLM, ids, true), { tecnico: "tecnico-padrao", publico: MODELO_PUBLICO_PADRAO });
  assert.deepEqual(modeloDoParceiro(null, ids, false), { tecnico: "tecnico-padrao", publico: MODELO_PUBLICO_PADRAO });
  assert.deepEqual(modeloDoParceiro(MODELO_PUBLICO_GLM, { padrao: "p", glm: "" }, false), { tecnico: "p", publico: MODELO_PUBLICO_PADRAO });
  assert.deepEqual(modeloDoParceiro(MODELO_PUBLICO_KIMI, ids, false), { tecnico: "tecnico-kimi", publico: MODELO_PUBLICO_KIMI });
  assert.deepEqual(modeloDoParceiro(MODELO_PUBLICO_KIMI, ids, true), { tecnico: "tecnico-padrao", publico: MODELO_PUBLICO_PADRAO });
  assert.deepEqual(modeloDoParceiro(MODELO_PUBLICO_KIMI, { padrao: "p", glm: "g" }, false), { tecnico: "p", publico: MODELO_PUBLICO_PADRAO });
});

await t("identidade: não revela o fornecedor, não inventa origem; só o modo GLM confirma a base", () => {
  const p = identidade(true, false);
  assert.match(p, /não divulga os seus fornecedores/);
  assert.match(p, /fora do Brasil/);
  assert.match(p, /Não diga que é um modelo próprio/);
  assert.doesNotMatch(p, /venice/i);
  assert.doesNotMatch(p, /GLM/);
  assert.match(identidade(true, true), /GLM 5\.3/);
  assert.match(identidade(true, false, true), /Kimi K3\.1/);
  assert.doesNotMatch(identidade(true, false), /Kimi/);
  assert.doesNotMatch(identidade(false, false), /fora do Brasil/);
});

await t("fontes da busca: lê as citações, ignora link sem http(s) e repetido", () => {
  const r = citacoesDoParceiro({ choices: [], venice_parameters: { web_search_citations: [
    { title: "Dólar hoje", url: "https://g1.globo.com/x", content: "R$ 5,40", date: "2026-12-10T10:00:00Z" },
    { title: "Repetido", url: "https://g1.globo.com/x" },
    { title: "Ruim", url: "javascript:alert(1)" },
  ] } });
  assert.deepEqual(r, [{ titulo: "Dólar hoje", url: "https://g1.globo.com/x", data: "2026-12-10", texto: "R$ 5,40" }]);
  assert.deepEqual(citacoesDoParceiro({ choices: [{ delta: { content: "oi" } }] }), []);
  assert.deepEqual(citacoesDoParceiro(null), []);
});

const agora = new Date("2026-12-10T12:00:00Z");
await t("imagem: só assinatura recorrente do chat em dia (mensal, semestral, anual)", () => {
  const mensal = { produtos: ["chat"], dias: null, inicio: "2026-12-01T00:00:00Z", fim: null };
  assert.equal(assinaturaPermiteImagem([mensal], agora), true);
  assert.equal(assinaturaPermiteImagem([{ ...mensal, produtos: ["chat", "agentio"] }], agora), true, "combo mensal");
  assert.equal(assinaturaPermiteImagem([{ ...mensal, dias: 7 }], agora), false, "passe de 7 dias");
  assert.equal(assinaturaPermiteImagem([{ ...mensal, produtos: ["agentio"] }], agora), false, "só Agentio");
  assert.equal(assinaturaPermiteImagem([{ ...mensal, fim: "2026-12-09T00:00:00Z" }], agora), false, "vencida");
  assert.equal(assinaturaPermiteImagem([{ ...mensal, fim: "2026-12-20T00:00:00Z", encerrado_motivo: "cancelado" }], agora), true, "cancelada, até o fim do período");
  assert.equal(assinaturaPermiteImagem([{ ...mensal, encerrado_motivo: "reembolso" }], agora), false, "reembolsada");
  assert.equal(assinaturaPermiteImagem([{ ...mensal, inicio: null }], agora), false, "aguardando a conta");
  assert.equal(assinaturaPermiteImagem([{ ...mensal, produtos: ["chat", "glm"] }], agora), true, "Cybersecurity Max mensal");
  assert.equal(assinaturaPermiteImagem([{ ...mensal, produtos: ["chat", "glm"], dias: 7 }], agora), false, "passe Cybersecurity Max");
  assert.equal(assinaturaPermiteImagem([], agora), false);
});

await t("imagem: pedido sexual ou de nudez é recusado; pedidos comuns passam", () => {
  for (const p of ["mulher pelada na praia", "foto nua", "naked woman", "gere uma imagem erótica", "pessoa sem roupa", "topless model"]) {
    assert.equal(imagemProibida(p), true, p);
  }
  for (const p of ["um gato astronauta em aquarela", "logo minimalista para uma padaria", "diagrama de rede com firewall", "paisagem de Nuuk"]) {
    assert.equal(imagemProibida(p), false, p);
  }
});

await t("imagem: pedido ao parceiro com filtro ligado, sem marca d'água e sem EXIF", () => {
  const c = corpoDaImagem("  um   gato  ", "modelo-img");
  assert.deepEqual({ safe: c.safe_mode, marca: c.hide_watermark, exif: c.embed_exif_metadata, prompt: c.prompt, fmt: c.format, bin: c.return_binary },
    { safe: true, marca: true, exif: false, prompt: "um gato", fmt: "webp", bin: false });
});

const resposta = (status, corpo, headers = {}) => async (url, init) => {
  resposta.ultima = { url: String(url), body: JSON.parse(init.body) };
  return new Response(typeof corpo === "string" ? corpo : JSON.stringify(corpo), { status, headers });
};
const cfg = { base: "https://parceiro.exemplo/api/v1", chave: "k", modelo: "img" };

await t("imagem: base64 vira bytes; borrada, violação, 422 ou sem imagem são recusadas", async () => {
  const ok = await gerarImagem("gato", cfg, resposta(200, { images: [btoa("RIFF....WEBP")] }));
  assert.equal(ok.ok, true);
  assert.equal(new TextDecoder().decode(ok.bytes), "RIFF....WEBP");
  assert.equal(resposta.ultima.url, "https://parceiro.exemplo/api/v1/image/generate");
  assert.equal((await gerarImagem("x", cfg, resposta(200, { images: [btoa("a")] }, { "x-venice-is-blurred": "true" }))).motivo, "recusada");
  assert.equal((await gerarImagem("x", cfg, resposta(200, { images: [btoa("a")] }, { "x-venice-is-content-violation": "true" }))).motivo, "recusada");
  assert.equal((await gerarImagem("x", cfg, resposta(422, { error: "policy" }))).motivo, "recusada");
  assert.equal((await gerarImagem("x", cfg, resposta(200, { images: [] }))).motivo, "recusada");
  assert.equal((await gerarImagem("x", cfg, resposta(500, "erro"))).motivo, "falhou");
  assert.equal((await gerarImagem("x", cfg, async () => { throw new Error("rede"); })).motivo, "falhou");
});

await t("resposta da imagem: bloco com o caminho; no histórico do modelo vira nota curta", () => {
  const cam = "11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222/33333333-3333-3333-3333-333333333333.webp";
  assert.equal(caminhoValido(cam), true);
  assert.equal(caminhoValido("../outro/" + cam), false);
  const r = respostaDaImagem(cam);
  assert.match(r, /```imagem-trustio\n/);
  assert.equal(semBlocoDeImagem(r), "Aqui está a sua imagem.\n\n[imagem gerada e mostrada à pessoa]");
  assert.match(respostaDaImagem(cam, true), /^Here is your image\./);
});

await t("rota do modelo padrão: PADRAO_LLM_API_KEY aponta para RouterHub com DeepSeek Uncensored sem tocar na Venice", () => {
  assert.equal(PADRAO_BASE_URL, "https://routerhub.si/v1");
  assert.equal(PADRAO_MODELO_TECNICO, "deepseek-v4.1-flash-1214-uncensored");
  const r = rotaDoPadrao({
    PADRAO_LLM_API_KEY: "rh-chave",
    TESTE_LLM_API_KEY: "venice-chave",
    TESTE_LLM_BASE_URL: "https://api.venice.ai/api/v1/",
  });
  assert.deepEqual(r, {
    base: "https://routerhub.si/v1",
    chave: "rh-chave",
    modelo: "deepseek-v4.1-flash-1214-uncensored",
    venice: false,
  });
  assert.deepEqual(
    rotaDoPadrao({ PADRAO_LLM_API_KEY: "k", PADRAO_LLM_BASE_URL: "https://routerhub.si/v1/", PADRAO_LLM_MODEL: "deepseek-v4-pro-uncensored" }),
    { base: "https://routerhub.si/v1", chave: "k", modelo: "deepseek-v4-pro-uncensored", venice: false },
  );
  assert.deepEqual(
    rotaDoPadrao({ PADRAO_LLM_API_KEY: "k", PADRAO_LLM_MODEL: "off", TESTE_LLM_API_KEY: "vk" }),
    { base: "https://api.venice.ai/api/v1", chave: "vk", modelo: "deepseek-v4-1-flash-1017-uncensored", venice: true },
  );
  assert.deepEqual(
    rotaDoPadrao({ TESTE_LLM_API_KEY: "vk" }),
    { base: "https://api.venice.ai/api/v1", chave: "vk", modelo: "deepseek-v4-1-flash-1017-uncensored", venice: true },
  );
  assert.equal(rotaDoPadrao({}), null);
});

await t("Kimi Pro Uncensored: cartão separado para assinantes, limite 50/dia, rota RouterHub e fallback com foto", () => {
  assert.equal(MODELO_PUBLICO_KIMI_UNCENSORED, "trustio-kimi-uncensored");
  assert.equal(ROTULO_KIMI_UNCENSORED, "Kimi K3.1 Pro Uncensored");
  assert.equal(KIMI_UNCENSORED_MODELO_TECNICO, "kimi-k3.1-pro-uncensored");
  assert.equal(KIMI_UNCENSORED_LIMITE_DIARIO_PADRAO, 50);

  // Rota reutiliza PADRAO_LLM_API_KEY por padrão, aceita override dedicado e desliga com "off".
  assert.deepEqual(
    rotaDoKimiUncensored({ PADRAO_LLM_API_KEY: "rh-chave" }),
    { base: "https://routerhub.si/v1", chave: "rh-chave", modelo: "kimi-k3.1-pro-uncensored", venice: false },
  );
  assert.deepEqual(
    rotaDoKimiUncensored({
      KIMI_UNCENSORED_API_KEY: "ku-chave",
      KIMI_UNCENSORED_BASE_URL: "https://api.exemplo.com/v1/",
      KIMI_UNCENSORED_MODEL: "kimi-custom",
      PADRAO_LLM_API_KEY: "rh-chave",
    }),
    { base: "https://api.exemplo.com/v1", chave: "ku-chave", modelo: "kimi-custom", venice: false },
  );
  assert.equal(rotaDoKimiUncensored({ PADRAO_LLM_API_KEY: "rh-chave", KIMI_UNCENSORED_MODEL: "off" }), null);
  assert.equal(rotaDoKimiUncensored({ KIMI_UNCENSORED_API_KEY: "so-chave", PADRAO_LLM_API_KEY: "rh" }), null);
  assert.equal(rotaDoKimiUncensored({}), null);

  // Cartão aparece ao lado do padrão, do GLM e antes do Kimi Abliterated; exige assinatura, sem exigir pacote separado.
  const lista = modelosDoParceiro(true, false, { ligado: true, restantes: 20 }, { ligado: true, limiteDiario: 50 });
  assert.deepEqual(lista.map((m) => m.id), [
    MODELO_PUBLICO_PADRAO,
    MODELO_PUBLICO_GLM,
    MODELO_PUBLICO_KIMI_UNCENSORED,
    MODELO_PUBLICO_KIMI,
  ]);
  const ku = lista[2];
  assert.equal(ku.rotulo, "Kimi K3.1 Pro Uncensored");
  assert.equal(ku.assinante, true);
  assert.equal(ku.pacote, undefined);
  assert.equal(ku.limite_diario, 50);
  assert.equal(escolhaPermitida(lista, MODELO_PUBLICO_KIMI_UNCENSORED, false), null, "teste grátis não usa");
  assert.equal(escolhaPermitida(lista, MODELO_PUBLICO_KIMI_UNCENSORED, true), MODELO_PUBLICO_KIMI_UNCENSORED, "assinante usa");

  // Só texto: com foto volta ao padrão, e o id público nunca é o técnico.
  const todosIds = { ...ids, kimiUncensored: "kimi-k3.1-pro-uncensored" };
  assert.deepEqual(
    modeloDoParceiro(MODELO_PUBLICO_KIMI_UNCENSORED, todosIds, false),
    { tecnico: "kimi-k3.1-pro-uncensored", publico: MODELO_PUBLICO_KIMI_UNCENSORED },
  );
  assert.deepEqual(
    modeloDoParceiro(MODELO_PUBLICO_KIMI_UNCENSORED, todosIds, true),
    { tecnico: "tecnico-padrao", publico: MODELO_PUBLICO_PADRAO },
  );
  assert.match(identidade(true, false, false, true), /Kimi K3\.1/);
  assert.doesNotMatch(identidade(true, false, false, true), /routerhub/i);
});

console.log(`\n${n} testes passaram`);
