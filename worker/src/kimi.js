// Pacote avulso do Kimi K3.1 Pro Abliterated: 50 perguntas por US$ 10.
// O webhook só credita quando a sessão casa com KIMI_PAYMENT_LINK ou KIMI_PRICE_ID
// (um ou vários, separados por vírgula ou espaço). Sem esses valores, nenhuma compra
// vira saldo. A moeda, quando a Stripe informa, tem de ser usd.

export const KIMI_PACOTE_PERGUNTAS = 50;

export function idsConfigurados(valor) {
  return String(valor ?? "").split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
}

/** Há um Payment Link ou price id do pacote? Sem isso o webhook não fala com o banco do Kimi. */
export function pacoteKimiConfigurado(env) {
  return idsConfigurados(env?.KIMI_PAYMENT_LINK).length > 0 || idsConfigurados(env?.KIMI_PRICE_ID).length > 0;
}

/**
 * A função ainda não existe no banco (migração não aplicada). O webhook trata isso como
 * "não havia pacote para estornar" e segue com o reembolso do plano.
 */
export function funcaoAusente(mensagem) {
  const texto = String(mensagem ?? "");
  return /\b404\b/.test(texto) || /PGRST202/i.test(texto) || /could not find the function/i.test(texto) ||
    /function .* does not exist/i.test(texto);
}

function id(v) {
  return (v && typeof v === "object" ? v.id : v) || null;
}

export function precoDaSessao(sessao) {
  return sessao?.line_items?.data?.[0]?.price?.id || sessao?.metadata?.price_id || null;
}

/**
 * A sessão paga é o pacote do Kimi? Só com o link ou o price id configurados.
 * Moeda diferente de usd (quando vem na sessão) não credita.
 */
export function compraEhPacoteKimi(sessao, env) {
  const links = new Set(idsConfigurados(env?.KIMI_PAYMENT_LINK));
  const precos = new Set(idsConfigurados(env?.KIMI_PRICE_ID));
  if (!links.size && !precos.size) return false;
  const moeda = String(sessao?.currency ?? "").trim().toLowerCase();
  if (moeda && moeda !== "usd") return false;
  const link = id(sessao?.payment_link);
  const preco = precoDaSessao(sessao);
  return Boolean((link && links.has(link)) || (preco && precos.has(preco)));
}

export function argsDoPacoteKimi(sessao, env, eventoId) {
  if (!compraEhPacoteKimi(sessao, env)) return null;
  return {
    p_email: sessao?.customer_details?.email || sessao?.customer_email || null,
    p_evento: eventoId || null,
    p_sessao: sessao?.id || null,
    p_payment_link: id(sessao?.payment_link),
    p_price_id: precoDaSessao(sessao),
    p_payment_intent: id(sessao?.payment_intent),
    p_quantidade: KIMI_PACOTE_PERGUNTAS,
  };
}
