// Kimi K3.1 Pro Abliterated: o modelo mais poderoso e mais caro do chat.
// A cota (50 por dia em America/Sao_Paulo, depois o saldo de pacotes) mora no banco
// (reservar_kimi). Aqui ficam o rótulo público, o erro que o cliente lê e para qual
// provedor a pergunta vai. Nenhum segredo tem valor padrão: sem KIMI_MODEL a opção
// não entra na lista.

export const MODELO_PUBLICO_KIMI = "trustio-kimi";
export const ROTULO_KIMI = "Kimi K3.1 Pro Abliterated";
export const ROTULO_PADRAO = "Trustio+18 Super Flash";
export const KIMI_LIMITE_DIARIO = 50;
export const KIMI_PACOTE_PERGUNTAS = 50;
export const KIMI_PRECO_USD = 10;

export type RotaKimi = { base: string; chave: string; modelo: string; venice: boolean };

export type AmbienteKimi = {
  KIMI_MODEL?: string | null;
  KIMI_API_KEY?: string | null;
  KIMI_BASE_URL?: string | null;
  TESTE_LLM_API_KEY?: string | null;
  TESTE_LLM_BASE_URL?: string | null;
};

const limpo = (v: string | null | undefined) => String(v ?? "").trim();

// Provedor da chamada. KIMI_API_KEY + KIMI_BASE_URL mandam para um endpoint próprio
// (OpenAI-compatível). Sem os dois, e só com os dois vazios, a pergunta vai ao mesmo
// parceiro do GLM (TESTE_LLM_*), com o id técnico de KIMI_MODEL. "off" ou vazio: não oferece.
export function rotaDoKimi(env: AmbienteKimi): RotaKimi | null {
  const modelo = limpo(env.KIMI_MODEL);
  if (!modelo || modelo.toLowerCase() === "off") return null;
  const chave = limpo(env.KIMI_API_KEY);
  const base = limpo(env.KIMI_BASE_URL).replace(/\/$/, "");
  if (chave || base) {
    if (!chave || !base) return null;
    return { base, chave, modelo, venice: /venice\.ai/i.test(base) };
  }
  const chaveParceiro = limpo(env.TESTE_LLM_API_KEY);
  const baseParceiro = (limpo(env.TESTE_LLM_BASE_URL) || "https://api.venice.ai/api/v1").replace(/\/$/, "");
  if (!chaveParceiro) return null;
  return { base: baseParceiro, chave: chaveParceiro, modelo, venice: true };
}

export function mensagemLimiteKimi(): string {
  return "Você usou as 50 perguntas de hoje do Kimi K3.1 Pro Abliterated e não há perguntas extras nesta conta. " +
    "O limite diário volta à meia-noite, no horário de Brasília. Um pacote de mais 50 perguntas custa US$ 10.";
}

export type SaldoKimi = {
  restantes?: number | null;
  restantes_diarios?: number | null;
  saldo_pacote?: number | null;
  limite_diario?: number | null;
};

// Corpo do 402. `error` é o código que o app lê; `message` é sempre em português.
export function respostaLimiteKimi(saldo: SaldoKimi, compraUrl?: string | null) {
  const url = limpo(compraUrl);
  return {
    error: "kimi_limit",
    message: mensagemLimiteKimi(),
    restantes: Number(saldo.restantes ?? 0),
    restantes_diarios: Number(saldo.restantes_diarios ?? 0),
    saldo_pacote: Number(saldo.saldo_pacote ?? 0),
    limite_diario: Number(saldo.limite_diario ?? KIMI_LIMITE_DIARIO),
    pacote: KIMI_PACOTE_PERGUNTAS,
    preco_usd: KIMI_PRECO_USD,
    ...(url ? { compra_url: url } : {}),
  };
}
