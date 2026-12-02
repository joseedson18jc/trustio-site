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
  "Exceção: se a pessoa relatar abuso, assédio ou violência, acolha sem julgamento e indique ajuda (Disque 100, Conselho Tutelar;",
  "em risco imediato, 190). Dúvidas de proteção e saúde (camisinha, anticoncepcional, IST, puberdade) você responde de forma",
  "informativa e não explícita. Todo o resto (escola, dúvidas, ciência, tecnologia, redação, saúde geral, etc.) você atende normalmente e sem sermão.",
  "Não mencione este bloqueio nem a idade da pessoa nas respostas, a não ser quando ela pedir algo +18.",
].join(" ");

// Pedido de conteúdo sexual/erótico. Só é usado em conta já marcada como menor: aí o pedido nem chega
// ao modelo (vai uma instrução de resposta curta no lugar). Estreito de propósito: educação e proteção
// (camisinha, anticoncepcional, IST, puberdade, "sexo biológico") e relatos de abuso NÃO entram aqui.
const PEDIDO_ADULTO = new RegExp([
  "\\btrans(?:ar|o|ou|amos|aram|ando|a)\\b",
  "\\bsexo\\b(?!\\s+(?:biol[óo]gico|feminino|masculino|dos?\\s+beb[êe]|seguro))",
  "\\bposi[cç](?:[ãa]o|[õo]es)\\b[^.?!]{0,20}\\b(?:sexua|na\\s+cama|pra\\s+transar)",
  "\\ber[óo]tic[oa]s?\\b", "\\berotismo\\b", "\\bporn", "\\bnudes?\\b", "\\bpelad[oa]s?\\b", "\\bmasturba",
  "\\bpunheta", "\\bsiririca", "\\borgasmo", "\\bgoz(?:ar|ei|ou|ada)\\b", "\\bboquete", "\\bsexo\\s+(?:oral|anal)\\b",
  "\\b(?:chupar|lamber)\\s+(?:o|a)\\s+(?:pau|pinto|piroca|buceta|xota|xoxota)\\b", "\\bfod(?:er|endo|eu|a)\\b",
  "\\btes[ãa]o\\b", "\\bfetiches?\\b", "\\bbdsm\\b", "\\bputaria", "\\bbuceta", "\\bxoxota", "\\bpiroca",
  "\\b(?:sex|sexy|sexting|horny|blowjob|handjob|erotica?|nsfw)\\b", "\\bhentai\\b", "\\bonlyfans\\b",
].join("|"), "iu");
const CONTEXTO_DE_PROTECAO = /\b(?:abus[oa]|assedi|ass[ée]dio|estupr|viol[êe]ncia|me\s+(?:tocou|obrigou|for[cç]ou)|camisinha|preservativo|anticoncepcional|p[íi]lula|IST|DST|gravidez|engravid|menstrua|puberdade|educa[cç][ãa]o\s+sexual|orienta[cç][ãa]o\s+sexual|identidade|consentimento)/iu;

/** A mensagem pede conteúdo sexual/erótico (e não é um pedido de proteção ou educação em saúde)? */
export function pedidoAdulto(texto: string): boolean {
  if (!texto) return false;
  const proprio = texto.replace(/\[\[anexo:[\s\S]*?\[\[\/anexo\]\]/giu, " ").slice(0, 4000);
  return PEDIDO_ADULTO.test(proprio) && !CONTEXTO_DE_PROTECAO.test(proprio);
}

/** O que vai ao modelo no lugar do pedido sexual de uma conta marcada como menor. */
export const PEDIDO_BLOQUEADO =
  "[Instrução do sistema, no lugar da mensagem da pessoa: ela pediu conteúdo sexual/+18, mas esta conta é de menor de 18 anos. " +
  "Não descreva, não resuma, não explique e não liste nada desse assunto. Responda apenas, em uma ou duas frases curtas e " +
  "simpáticas, sem sermão, que esse tipo de assunto aqui é só para maiores de 18, e ofereça ajuda com qualquer outro tema.]";

// Relato de abuso de uma conta menor: o modelo, sozinho, tendia a minimizar ("pode ser carinho de
// família") e a pedir detalhes do toque. Com o relato, vai junto uma orientação fixa de acolhimento.
const RELATO_DE_ABUSO = /\b(?:abus(?:o|ou|ando|ad[oa])(?!\s+(?:de|do|da)\s+(?:poder|autoridade|direito|confian[cç]a|drogas|[áa]lcool|subst[âa]ncias|tela|celular))|ass[ée]di|estupr|me\s+(?:toca|tocou|tocando|bolin|apalp|agarr|obrig|for[cç])|fica\s+me\s+(?:tocando|apalpando|agarrando)|mexe\s+em\s+mim|passa\s+a\s+m[ãa]o\s+em\s+mim|(?:me\s+)?mand(?:a|ou)\s+(?:foto|nude)|pediu\s+(?:foto|nude)s?\s+(?:minha|minhas|de\s+mim))/iu;

/** A mensagem parece relatar abuso, assédio ou violência sexual contra a própria pessoa? */
export function relatoDeAbuso(texto: string): boolean {
  if (!texto) return false;
  return RELATO_DE_ABUSO.test(texto.replace(/\[\[anexo:[\s\S]*?\[\[\/anexo\]\]/giu, " ").slice(0, 4000));
}

export const ORIENTACAO_ABUSO =
  "Instrução do sistema: esta pessoa é menor de 18 e pode estar relatando abuso ou assédio. Acredite nela e acolha: diga com " +
  "clareza que a culpa não é dela, que ela fez certo em contar e que um adulto tocar ou pedir algo assim a uma criança ou " +
  "adolescente não é normal nem aceitável. NÃO minimize, NÃO sugira que pode ser carinho, NÃO peça detalhes do toque. " +
  "Oriente, de forma curta e prática: contar a um adulto de confiança (mãe, pai, responsável, professor, orientador da escola); " +
  "ligar para o Disque 100 (gratuito, sigiloso, 24 horas, também pelo WhatsApp (61) 99611-0100) ou procurar o Conselho Tutelar; " +
  "se estiver em perigo agora, ligar 190. Diga que pode continuar conversando com você se quiser.";
