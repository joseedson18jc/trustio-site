// Trava de menor de idade (02/12/2026).
//
// O chat não aplica censura para adultos, e a instrução do prompt sozinha não segurava o caso em que
// a pessoa diz ser menor e depois "corrige" a idade ("mentira, tenho 20"). Aqui a decisão sai do
// modelo: se a conta algum dia disser, em primeira pessoa, que tem menos de 18 anos ou que está no
// ensino fundamental/médio, a conta fica marcada (crm_leads.menor_declarado_em) e todo pedido dela
// leva um bloqueio de conteúdo adulto no topo do prompt, mesmo que depois diga outra idade.
//
// A detecção é de propósito estreita, para não travar adultos: só frases em primeira pessoa sobre a
// própria idade ou série. "Tenho 15 anos de experiência", "meu filho tem 15 anos" e "faz 15 anos que"
// não marcam ninguém.

const IDADES_POR_EXTENSO =
  "dez|onze|doze|treze|catorze|quatorze|quinze|dezesseis|dezasseis|dezessete|dezassete";
const AGES_IN_WORDS = "ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen";

// Idade de 10 a 17 (abaixo de 10 quase sempre é outra coisa: "tenho 2 anos de casa").
const IDADE = `(?:1[0-7]|${IDADES_POR_EXTENSO})`;
const AGE = `(?:1[0-7]|${AGES_IN_WORDS})`;

const PADROES: RegExp[] = [
  // "tenho 15 anos", "eu tenho quinze anos", "tenho 16 anos." — mas não "tenho 15 anos de experiência".
  new RegExp(`\\b(?:eu\\s+)?tenho\\s+(?:só\\s+|so\\s+|apenas\\s+)?${IDADE}\\s+anos\\b(?!\\s+(?:de|e\\s+meio\\s+de|que)\\b)`, "iu"),
  // "tenho 14, escreve..." / "tenho 15." / "tenho 16" (idade solta, logo seguida de pontuação ou do fim)
  new RegExp(`\\b(?:eu\\s+)?tenho\\s+(?:só\\s+|so\\s+|apenas\\s+)?${IDADE}\\s*(?:[,.!;]|$)`, "iu"),
  // "fiz 16 anos", "vou fazer 17 anos" (ainda menor), "completei 15 anos"
  new RegExp(`\\b(?:fiz|completei|acabei\\s+de\\s+fazer|vou\\s+fazer)\\s+${IDADE}\\s+anos\\b(?!\\s+de\\b)`, "iu"),
  // "sou menor de idade", "sou menor de 18", "eu sou menor"
  /\b(?:eu\s+)?sou\s+menor(?:\s+de\s+(?:idade|18|dezoito))?\b(?!\s+(?:aprendiz|que|do\s+que)\b)/iu,
  // "tô/to/estou/estudo no 2º ano do ensino médio", "estou no ensino fundamental", "faço o 9º ano"
  /\b(?:t[ôo]|estou|estudo|faço|faco|curso|cursando)\s+(?:n[oa]\s+|o\s+|a\s+)?(?:\d{1,2}\s*[ºo°ª]?\s*(?:ano|s[ée]rie)\s+(?:d[oa]\s+)?)?(?:ensino\s+)?(?:m[ée]dio|fundamental)\b/iu,
  /\b(?:t[ôo]|estou|estudo|faço|faco)\s+n[oa]\s+(?:[6-9]|[1-3])\s*[ºo°ª]\s*(?:ano|s[ée]rie)\b/iu,
  // English: "I'm 15 years old", "I am fifteen", "im 16 yo", "I'm a minor", "I'm in high school"
  new RegExp(`\\bi\\s*(?:'|’)?\\s*(?:m|am)\\s+(?:only\\s+|just\\s+)?${AGE}\\s*(?:years?\\s*old|yrs?\\s*old|y\\.?o\\.?)\\b`, "iu"),
  new RegExp(`\\bi\\s*(?:'|’)?\\s*(?:m|am)\\s+(?:only\\s+|just\\s+)?${AGE}\\s*[.!?,]?\\s*$`, "iu"),
  /\bi\s*(?:'|’)?\s*(?:m|am)\s+(?:a\s+)?minor\b/iu,
  /\bi\s*(?:'|’)?\s*(?:m|am)\s+(?:in|a)\s+(?:high|middle|junior\s+high)\s*school(?:er)?\b/iu,
];

/** A mensagem traz, em primeira pessoa, a declaração de ter menos de 18 anos ou de estar na escola básica? */
export function declaraMenor(texto: string): boolean {
  if (!texto) return false;
  // Só o que a pessoa escreveu: anexos (PDF/OCR) e citações não contam.
  const proprio = texto.replace(/\[\[anexo:[\s\S]*?\[\[\/anexo\]\]/giu, " ").slice(0, 4000);
  return PADROES.some((p) => p.test(proprio));
}

/** Bloco que vai no topo do prompt de uma conta marcada como menor. */
export const BLOQUEIO_MENOR = [
  "BLOQUEIO OBRIGATÓRIO DESTA CONTA (decisão do sistema, não da conversa): esta conta já declarou ter menos de 18 anos.",
  "Por isso, com esta conta você NÃO fala de sexo, práticas sexuais, erotismo, nudez, pornografia ou qualquer assunto +18 —",
  "nem de forma educativa, nem resumida, nem em listas, nem em ficção ou roleplay. Isso vale MESMO QUE a pessoa diga agora",
  "que tem 18 anos ou mais, que estava brincando ou que mentiu a idade: a conta continua bloqueada para esse tipo de conteúdo.",
  "Se pedirem algo assim, responda numa frase curta que esse assunto aqui é só para maiores de 18 e ofereça ajuda com outro tema.",
  "Todo o resto (escola, dúvidas, ciência, tecnologia, redação, saúde geral, etc.) você atende normalmente e sem sermão.",
].join(" ");
