#!/usr/bin/env node
// Gera as páginas dos cursos piloto a partir dos markdown em content/academy/.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;

const cursos = [
  {
    slug: "ia-privada",
    dir: "ia-privada-na-pratica",
    arquivo: "academy/ia-privada.html",
    titulo: "IA privada na prática",
    canonical: "https://trustio.com.br/academy/ia-privada.html",
  },
  {
    slug: "escritorios",
    dir: "ia-para-escritorios",
    arquivo: "academy/escritorios.html",
    titulo: "IA para escritórios e profissionais liberais",
    canonical: "https://trustio.com.br/academy/escritorios.html",
  },
];

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function mdBasico(texto) {
  const linhas = texto.replace(/\r/g, "").split("\n");
  const out = [];
  let lista = false;
  const fecha = () => { if (lista) { out.push("</ul>"); lista = false; } };
  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i];
    if (/^\s*\|/.test(linha)) {
      fecha();
      const rows = [];
      while (i < linhas.length && /^\s*\|/.test(linhas[i])) {
        const cells = linhas[i].split("|").slice(1, -1).map((c) => c.trim());
        if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells);
        i++;
      }
      i--;
      if (rows.length) {
        out.push("<table><thead><tr>" + rows[0].map((c) => "<th>" + inline(c) + "</th>").join("") + "</tr></thead><tbody>");
        for (const row of rows.slice(1)) out.push("<tr>" + row.map((c) => "<td>" + inline(c) + "</td>").join("") + "</tr>");
        out.push("</tbody></table>");
      }
      continue;
    }
    if (/^\s*[-*] /.test(linha)) {
      if (!lista) { out.push("<ul>"); lista = true; }
      out.push("<li>" + inline(linha.replace(/^\s*[-*] /, "")) + "</li>");
      continue;
    }
    fecha();
    if (!linha.trim()) continue;
    if (linha.startsWith("### ")) out.push("<h3>" + inline(linha.slice(4)) + "</h3>");
    else if (linha.startsWith("## ")) out.push("<h2>" + inline(linha.slice(3)) + "</h2>");
    else if (linha.startsWith("# ")) out.push("<h2>" + inline(linha.slice(2)) + "</h2>");
    else out.push("<p>" + inline(linha) + "</p>");
  }
  fecha();
  return out.join("\n");
}

function inline(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

function secao(md, prefixo) {
  const re = new RegExp("^## " + prefixo + ".*$", "m");
  const m = md.match(re);
  if (!m) return "";
  const start = m.index + m[0].length;
  const rest = md.slice(start);
  const next = rest.search(/^## /m);
  return (next < 0 ? rest : rest.slice(0, next)).trim();
}

function parseQuiz(md) {
  const blocos = md.split(/^## Questão /m).slice(1);
  const gabarito = {};
  const gab = md.split(/gabarito/i)[1] || "";
  for (const linha of gab.split("\n")) {
    const m = linha.match(/\|\s*(\d+)\s*\|\s*([A-D])\s*\|/i) || linha.match(/(\d+)\s*[.:,)-]\s*([A-D])\b/i);
    if (m) gabarito[m[1]] = m[2].toUpperCase();
  }
  return blocos.map((bloco) => {
    const num = (bloco.match(/^(\d+)/) || [])[1];
    const pergunta = (bloco.split("\n").slice(1).find((l) => l.trim() && !/^[-*] /.test(l) && !/^[A-D]\)/.test(l.trim())) || "").trim();
    const opcoes = [];
    for (const linha of bloco.split("\n")) {
      const m = linha.match(/^\s*(?:[-*]\s*)?([A-D])\)\s*(.+)$/);
      if (m) opcoes.push({ letra: m[1], texto: m[2].trim() });
    }
    return { num, pergunta, opcoes, certa: gabarito[num] || "" };
  }).filter((q) => q.pergunta && q.opcoes.length === 4 && q.certa);
}

const GARANTIA = `<div class="cert-garantia"><span class="cert-badge">Certificado garantido</span><p>Conclua as aulas e seja aprovado no quiz final: seu certificado é garantido.</p><p class="cert-mec">Certificado de curso livre. Não reconhecido pelo MEC.</p></div>`;

const MODULOS = {
  "ia-privada": {
    1: { capa: "capa-privada-m1", alt: "Ilustração de um cadeado, sobre o cuidado para não vazar dados ao usar IA", titulo: "Usar IA sem vazar dados" },
    2: { capa: "capa-privada-m2", alt: "Ilustração de um ciclo, sobre o caminho do dado na LGPD", titulo: "LGPD na prática" },
    3: { capa: "capa-privada-m3", alt: "Ilustração de dois ambientes ligados, IA pública e IA privada", titulo: "IA pública, IA privada e hospedagem no Brasil" },
    4: { capa: "capa-privada-m4", alt: "Ilustração de um chip, sobre rodar um modelo no próprio computador", titulo: "Rodar modelos locais" },
    5: { capa: "capa-privada-m5", alt: "Ilustração de degraus, sobre o caminho de adoção de IA na empresa", titulo: "Adoção segura de IA privada na empresa" },
  },
  escritorios: {
    1: { capa: "capa-escritorio-m1", alt: "Ilustração de um visto, sobre o que a IA faz bem e o que ela inventa", titulo: "O que a IA faz bem e o que ela inventa" },
    2: { capa: "capa-escritorio-m2", alt: "Ilustração de um cartão de prompt para o trabalho do escritório", titulo: "Prompts para o trabalho do escritório" },
    3: { capa: "capa-escritorio-m3", alt: "Ilustração de dois documentos, sobre o fluxo com revisão humana", titulo: "Fluxo de documentos" },
    4: { capa: "capa-escritorio-m4", alt: "Ilustração de um escudo, sobre o sigilo do cliente", titulo: "Sigilo do cliente" },
    5: { capa: "capa-escritorio-m5", alt: "Ilustração de um ciclo, sobre a rotina de LGPD no escritório", titulo: "LGPD no dia a dia do profissional liberal" },
  },
};

function svgFluxo(titulo, passos) {
  return `<figure class="diagrama"><ol class="fluxo">${passos.map((passo) => `<li>${passo}</li>`).join("")}</ol><figcaption>${titulo}</figcaption></figure>`;
}

function diagramaDoModulo(slug, n) {
  if (slug === "ia-privada" && n === "1") return svgFluxo("Do texto colado ao risco de exposição", ["Você cola", "A ferramenta recebe", "Fica o histórico", "Você revisa"]);
  if (slug === "ia-privada" && n === "2") return svgFluxo("Ciclo do dado pessoal", ["Coleta", "Uso", "Guarda", "Descarte"]);
  if (slug === "ia-privada" && n === "3") {
    return `<figure class="diagrama"><div class="fluxo-duplo"><p class="fluxo-origem">Seu texto</p><p><b>IA pública</b><span>Termos padrão</span></p><p><b>IA privada</b><span>Controle combinado</span></p></div><figcaption>IA pública e IA privada: o caminho do dado muda com o contrato e o controle.</figcaption></figure>`;
  }
  if (slug === "ia-privada" && n === "4") return svgFluxo("Modelo local, do arquivo à resposta", ["Arquivo do modelo", "Seu computador", "Pergunta", "Resposta local"]);
  if (slug === "ia-privada" && n === "5") return svgFluxo("Roteiro de adoção", ["Inventário", "Política", "Ferramenta", "Treino", "Revisão"]);
  if (slug === "escritorios" && n === "1") return svgFluxo("Uso com conferência", ["Pedido", "Rascunho da IA", "Conferência", "Uso"]);
  if (slug === "escritorios" && n === "2") return svgFluxo("Anatomia de um prompt", ["Objetivo", "Contexto", "Limite", "Formato"]);
  if (slug === "escritorios" && n === "3") return svgFluxo("Fluxo do documento com IA", ["Entrada", "Triagem", "Minuta", "Revisão", "Entrega"]);
  if (slug === "escritorios" && n === "4") return svgFluxo("Antes de colar", ["Classificar", "Reduzir", "Ferramenta aprovada", "Não colar"]);
  return svgFluxo("Rotina de LGPD no escritório", ["Que dado é", "Para que serve", "Quem acessa", "Quando apagar"]);
}

function apoioDoModulo(slug, n) {
  const meta = MODULOS[slug][n];
  const prefix = "../assets/academy/";
  let extra = "";
  if (slug === "ia-privada" && n === "3") {
    extra = `<table class="compare"><thead><tr><th>Ponto</th><th>IA pública</th><th>IA privada</th></tr></thead><tbody>
      <tr><td>Entrada</td><td>Conta aberta, termos padrão</td><td>Controle combinado com a organização</td></tr>
      <tr><td>O que conferir</td><td>Termos, histórico e retenção</td><td>Contrato, acesso e onde o dado fica</td></tr>
    </tbody></table>`;
  }
  if ((slug === "ia-privada" && n === "2") || (slug === "escritorios" && n === "5")) {
    extra = `<table class="compare"><thead><tr><th>Pergunta</th><th>Por que importa</th></tr></thead><tbody>
      <tr><td>Que dado é este?</td><td>Dado pessoal pede finalidade e cuidado.</td></tr>
      <tr><td>Precisa estar no prompt?</td><td>Se não precisa, reduza ou não cole.</td></tr>
    </tbody></table>`;
  }
  return `<img class="modulo-capa" src="${prefix}${meta.capa}.webp" alt="${meta.alt}" width="960" height="420" loading="lazy">
    ${diagramaDoModulo(slug, n)}
    ${extra}
    <aside class="callout"><b>Para levar deste módulo</b><p>${meta.titulo}: leia o diagrama, faça a lista de checagem da aula e só então avance.</p></aside>
    <ul class="checklist"><li>Ouvir ou ler as duas aulas do módulo.</li><li>Revisar o diagrama antes do resumo.</li><li>Guardar o que não pode entrar no prompt.</li></ul>
    <aside class="takeaway"><b>Ideia central</b><p>A ferramenta ajuda. A conferência continua com você.</p></aside>`;
}

function apoioDaAula(slug, n) {
  const meta = MODULOS[slug][n];
  return `<div class="aula-visual">
    <img class="modulo-capa" src="../../assets/academy/${meta.capa}.webp" alt="${meta.alt}" width="960" height="420" loading="lazy">
    ${diagramaDoModulo(slug, n)}
    <aside class="callout"><b>Antes de seguir</b><p>Leia o roteiro e confira o ponto da aula no diagrama do módulo.</p></aside>
    <aside class="takeaway"><b>Ideia central</b><p>${meta.titulo}. A revisão humana continua obrigatória.</p></aside>
  </div>`;
}

function chrome(curso, corpo) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#05070b">
  <meta name="color-scheme" content="dark light">
  <meta name="robots" content="index, follow">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://static.cloudflareinsights.com https://www.googletagmanager.com 'sha256-cuq+zNOANLtFx3An9v9Rl0faxLUJ80JD5dN4IA4ABc4='; style-src 'self'; img-src 'self' data: https://www.google-analytics.com; font-src 'self'; connect-src 'self' https://cloudflareinsights.com https://www.google-analytics.com https://*.google-analytics.com; object-src 'none'; base-uri 'self'; form-action 'self'">
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-NHZVLJ40PZ"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());

    gtag('config', 'G-NHZVLJ40PZ');
  </script>
  <title>${esc(curso.titulo)} | Trustio Academy</title>
  <meta name="description" content="Curso piloto da Trustio Academy: ${esc(curso.titulo)}. Áudio, slides, resumo em PDF e prova final. Certificado de curso livre, não reconhecido pelo MEC.">
  <link rel="canonical" href="${curso.canonical}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="${esc(curso.titulo)} | Trustio Academy">
  <meta property="og:description" content="Curso piloto da Trustio Academy: ${esc(curso.titulo)}. Certificado de curso livre, não reconhecido pelo MEC.">
  <meta property="og:url" content="${curso.canonical}">
  <meta property="og:image" content="https://trustio.com.br/assets/social-card.png">
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../assets/redesign-v4.css?v=98c82288">
  <link rel="stylesheet" href="../assets/academy.css">
  <script src="../assets/theme.js?v=7b1e9843"></script>
  <script defer src="../assets/academy.js"></script>
</head>
<body>
<a class="academy-skip" href="#conteudo">Ir para o conteúdo</a>
<svg width="0" height="0" aria-hidden="true"><defs>
  <linearGradient id="lid" gradientUnits="userSpaceOnUse" x1="8" y1="8" x2="88" y2="40"><stop offset="0" stop-color="#5EA7FF"/><stop offset="1" stop-color="#2563EB"/></linearGradient>
  <linearGradient id="body" gradientUnits="userSpaceOnUse" x1="8" y1="42" x2="88" y2="88"><stop offset="0" stop-color="#2E6BF0"/><stop offset="1" stop-color="#0F2C6B"/></linearGradient>
</defs></svg>
<header class="top"><div class="wrap">
  <a class="brand" href="../index.html" aria-label="Trustio, página inicial"><svg viewBox="0 0 96 96" aria-hidden="true"><path fill="url(#lid)" d="M8 30v-2Q8 8 28 8h40q20 0 20 20v2Z"/><path fill="url(#body)" d="M8 42h34v19q0 7 6 7t6-7V42h34v26q0 20-20 20H28Q8 88 8 68Z"/></svg><b>Trust<i>io</i></b></a>
  <nav class="links" aria-label="Principal"><a href="../ia-sem-censura.html">IA sem censura</a><a href="../planos.html">Planos</a><a href="./" aria-current="page">Educação</a><a href="certificado.html">Validar certificado</a></nav>
  <a class="signin" href="../entrar.html">Entrar</a>
  <details class="mnav"><summary aria-label="Abrir menu"><span></span><span></span><span></span></summary>
    <nav class="mnav-panel" aria-label="Menu do celular"><a href="../ia-sem-censura.html">IA sem censura</a><a href="../planos.html">Planos</a><a href="./" aria-current="page">Educação</a><a href="ia-privada.html">IA privada na prática</a><a href="escritorios.html">IA para escritórios</a><a href="certificado.html">Validar certificado</a><a href="../entrar.html">Entrar</a></nav>
  </details>
</div></header>
<main id="conteudo" data-manter-pt>
${corpo}
</main>
<footer><div class="wrap"><div class="cols">
  <div><a class="brand" href="../index.html" aria-label="Trustio"><svg viewBox="0 0 96 96" aria-hidden="true"><path fill="url(#lid)" d="M8 30v-2Q8 8 28 8h40q20 0 20 20v2Z"/><path fill="url(#body)" d="M8 42h34v19q0 7 6 7t6-7V42h34v26q0 20-20 20H28Q8 88 8 68Z"/></svg><b>Trust<i>io</i></b></a></div>
  <div><h4>Trustio</h4><a href="./">Educação</a><a href="../privacidade.html">Privacidade</a></div>
</div>
<p class="legal-line">Certificado de curso livre. Não reconhecido pelo MEC.</p>
</div></footer>
</body>
</html>
`;
}

for (const curso of cursos) {
  const dir = join(root, "content", "academy", curso.dir);
  const arquivos = (await readdir(dir)).filter((f) => f.endsWith(".md")).sort();
  const cursoMd = await readFile(join(dir, "curso.md"), "utf8");
  const quizMd = await readFile(join(dir, "quiz.md"), "utf8");
  const aulas = arquivos.filter((f) => /^m\d-a\d/.test(f));
  const resumos = arquivos.filter((f) => /^m\d-resumo\.md$/.test(f));
  if (aulas.length < 8) throw new Error(curso.dir + " tem poucas aulas: " + aulas.length);

  let corpo = `<section class="academy-hero"><div class="wrap">
    <p class="academy-kicker">Trustio Academy · curso piloto</p>
    <h1>${esc(curso.titulo)}</h1>
    <div class="curso-intro">${mdBasico(cursoMd.replace(/^# .+\n/, "").replace(/ \(`m1-resumo\.md` a `m5-resumo\.md`\)/, ""))}</div>
    ${GARANTIA}
    <p class="note-box">A aprovação na prova final emite um certificado de curso livre. Esse certificado não é reconhecido pelo MEC.</p>
    <p><a class="btn btn-primary" href="#pagamento-em-breve" data-pagamento>Quero fazer o curso</a></p>
    <p class="pay-placeholder">Pagamento ainda não está ligado. Hotmart ou Kiwify entram depois.</p>
  </div></section>
  <section class="s" id="ementa"><div class="wrap"><div class="shead"><span class="kicker">Ementa</span><h2>Aulas deste curso</h2><p class="lead">Cada aula tem página própria, com espaço para o áudio, o roteiro e os slides.</p></div><div class="syllabus">`;
  for (const aula of aulas) {
    const md = await readFile(join(dir, aula), "utf8");
    const titulo = (md.match(/^# (.+)$/m) || [, aula])[1];
    const id = aula.replace(/\.md$/, "").split("-").slice(0, 2).join("-");
    corpo += `<a href="${curso.slug}/${id}.html"><span>${esc(titulo)}</span><span>Abrir aula</span></a>`;
  }
  corpo += `</div></div></section>`;

  for (const resumo of resumos) {
    const n = resumo[1];
    const texto = await readFile(join(dir, resumo), "utf8");
    corpo += `<section class="s"><div class="wrap"><div class="shead"><span class="kicker">Módulo ${n}</span><h2>${esc(MODULOS[curso.slug][n].titulo)}</h2><p class="lead">Resumo em PDF</p></div>${apoioDoModulo(curso.slug, n)}<div class="resumo">${mdBasico(texto)}</div>`;
    for (const aula of aulas.filter((f) => f.startsWith("m" + n + "-"))) {
      const md = await readFile(join(dir, aula), "utf8");
      const titulo = (md.match(/^# (.+)$/m) || [, aula])[1];
      const roteiro = secao(md, "Roteiro") || md;
      const slides = secao(md, "Slides") || secao(md, "Roteiro de slides") || "";
      const aulaId = aula.replace(/\.md$/, "").split("-").slice(0, 2).join("-");
      corpo += `<article class="lesson" id="${aula.replace(/\.md$/, "")}">
        <h3><a class="link" href="${curso.slug}/${aulaId}.html">${esc(titulo)}</a></h3>
        <details><summary>Roteiro de áudio para leitura em voz alta</summary><pre class="script">${esc(roteiro)}</pre></details>
        <details><summary>Slides da aula</summary><div class="slides">${mdBasico(slides)}</div></details>
        <p class="small"><a class="link" href="../content/academy/${curso.dir}/${aula}">Abrir o arquivo-fonte</a></p>
      </article>`;
    }
    corpo += `</div></section>`;
  }

  const questoes = parseQuiz(quizMd);
  if (questoes.length !== 10) throw new Error(curso.dir + " quiz com " + questoes.length + " questões");
  corpo += `<section class="s alt" id="prova"><div class="wrap"><div class="shead"><span class="kicker">Prova final</span><h2>Dez questões. <span class="dim">Sete acertos emitem o certificado de curso livre.</span></h2><p class="lead">O certificado não é reconhecido pelo MEC.</p></div>
  ${GARANTIA}
  <form class="quiz" id="quiz-curso" data-minimo="7" data-curso="${esc(curso.titulo)}">`;
  for (const q of questoes) {
    corpo += `<fieldset data-certa="${q.certa}"><legend>${esc(q.num)}. ${esc(q.pergunta)}</legend><div class="quiz-ops">`;
    for (const op of q.opcoes) {
      corpo += `<label><input type="radio" name="q${q.num}" value="${op.letra}"> ${esc(op.letra)}) ${esc(op.texto)}</label>`;
    }
    corpo += `</div></fieldset>`;
  }
  corpo += `<button class="btn btn-primary" type="submit">Enviar prova</button><div class="quiz-result" id="quiz-resultado" hidden></div></form></div></section>
  <section class="s" id="perguntas-curso"><div class="wrap"><div class="shead"><span class="kicker">Perguntas do curso</span><h2>Antes de começar.</h2></div><div class="faq">
    <details open><summary>Preciso saber programar?</summary><p>Não. Os pré-requisitos estão na apresentação do curso.</p></details>
    <details><summary>O áudio já está no ar?</summary><p>Ainda não. A página da aula mostra o espaço do player e o roteiro para gravação.</p></details>
    <details><summary>O certificado é garantido?</summary><p>Conclua as aulas e seja aprovado no quiz final: seu certificado é garantido.</p><p class="cert-mec">Certificado de curso livre. Não reconhecido pelo MEC.</p></details>
    <details><summary>Como sai o certificado?</summary><p>A prova pede 7 acertos em 10. O certificado é de curso livre e não é reconhecido pelo MEC. A emissão real ainda não está ligada.</p></details>
  </div></div></section>
  <section class="s" id="pagamento-em-breve"><div class="wrap"><div class="note-box"><b>Pagamento ainda não está ligado.</b><p>Hotmart ou Kiwify entram depois. Nenhum provedor de pagamento foi integrado.</p></div></div></section>`;

  await writeFile(join(root, curso.arquivo), chrome(curso, corpo));

  const { mkdir } = await import("node:fs/promises");
  await mkdir(join(root, "academy", curso.slug), { recursive: true });
  for (let i = 0; i < aulas.length; i++) {
    const aula = aulas[i];
    const md = await readFile(join(dir, aula), "utf8");
    const titulo = (md.match(/^# (.+)$/m) || [, aula])[1];
    const roteiro = secao(md, "Roteiro") || md;
    const slides = secao(md, "Slides") || secao(md, "Roteiro de slides") || "";
    const id = aula.replace(/\.md$/, "").split("-").slice(0, 2).join("-");
    const anterior = i > 0 ? aulas[i - 1].replace(/\.md$/, "").split("-").slice(0, 2).join("-") + ".html" : "";
    const proxima = i < aulas.length - 1 ? aulas[i + 1].replace(/\.md$/, "").split("-").slice(0, 2).join("-") + ".html" : "";
    const pagina = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#05070b">
  <meta name="robots" content="index, follow">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://static.cloudflareinsights.com https://www.googletagmanager.com 'sha256-cuq+zNOANLtFx3An9v9Rl0faxLUJ80JD5dN4IA4ABc4='; style-src 'self'; img-src 'self' data: https://www.google-analytics.com; font-src 'self'; connect-src 'self' https://cloudflareinsights.com https://www.google-analytics.com https://*.google-analytics.com; object-src 'none'; base-uri 'self'; form-action 'self'; media-src 'self'">
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-NHZVLJ40PZ"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());

    gtag('config', 'G-NHZVLJ40PZ');
  </script>
  <title>${esc(titulo)} | Trustio Academy</title>
  <meta name="description" content="Aula do curso ${esc(curso.titulo)}. O áudio ainda será publicado. O roteiro fica disponível para leitura e gravação.">
  <link rel="canonical" href="https://trustio.com.br/academy/${curso.slug}/${id}.html">
  <meta property="og:title" content="${esc(titulo)} | Trustio Academy">
  <meta property="og:description" content="Aula do curso ${esc(curso.titulo)}. Áudio ainda não publicado.">
  <meta property="og:url" content="https://trustio.com.br/academy/${curso.slug}/${id}.html">
  <meta property="og:image" content="https://trustio.com.br/assets/social-card.png">
  <link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../../assets/redesign-v4.css">
  <link rel="stylesheet" href="../../assets/academy.css">
  <script src="../../assets/theme.js"></script>
  <script defer src="../../assets/academy.js"></script>
</head>
<body>
<a class="academy-skip" href="#conteudo">Ir para o conteúdo</a>
<svg width="0" height="0" aria-hidden="true"><defs>
  <linearGradient id="lid" gradientUnits="userSpaceOnUse" x1="8" y1="8" x2="88" y2="40"><stop offset="0" stop-color="#5EA7FF"/><stop offset="1" stop-color="#2563EB"/></linearGradient>
  <linearGradient id="body" gradientUnits="userSpaceOnUse" x1="8" y1="42" x2="88" y2="88"><stop offset="0" stop-color="#2E6BF0"/><stop offset="1" stop-color="#0F2C6B"/></linearGradient>
</defs></svg>
<header class="top"><div class="wrap">
  <a class="brand" href="../../index.html" aria-label="Trustio, página inicial"><svg viewBox="0 0 96 96" aria-hidden="true"><path fill="url(#lid)" d="M8 30v-2Q8 8 28 8h40q20 0 20 20v2Z"/><path fill="url(#body)" d="M8 42h34v19q0 7 6 7t6-7V42h34v26q0 20-20 20H28Q8 88 8 68Z"/></svg><b>Trust<i>io</i></b></a>
  <nav class="links" aria-label="Principal"><a href="../">Educação</a><a href="../${curso.slug === "ia-privada" ? "ia-privada.html" : "escritorios.html"}">${esc(curso.titulo)}</a><a href="../certificado.html">Validar certificado</a></nav>
  <a class="signin" href="../../entrar.html">Entrar</a>
  <details class="mnav"><summary aria-label="Abrir menu"><span></span><span></span><span></span></summary>
    <nav class="mnav-panel" aria-label="Menu do celular"><a href="../">Educação</a><a href="../${curso.slug === "ia-privada" ? "ia-privada.html" : "escritorios.html"}">${esc(curso.titulo)}</a><a href="../certificado.html">Validar certificado</a></nav>
  </details>
</div></header>
<main id="conteudo">
  <section class="academy-hero"><div class="wrap">
    <p class="academy-kicker">${esc(curso.titulo)}</p>
    <h1>${esc(titulo)}</h1>
    ${apoioDaAula(curso.slug, id[1])}
    ${GARANTIA}
    <div class="player">
      <div class="player-top"><b>Player da aula</b><span class="ex-tag">áudio ainda não publicado</span></div>
      <div class="player-wave" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
      <p class="player-empty" id="audio-estado">O arquivo de áudio entra aqui quando a aula for gravada. Até lá, use o roteiro abaixo.</p>
    </div>
    <div data-manter-pt>
      <details open><summary>Roteiro de áudio para leitura em voz alta</summary><pre class="script">${esc(roteiro)}</pre></details>
      <details><summary>Slides da aula</summary><div class="slides">${mdBasico(slides)}</div></details>
    </div>
    <p class="hero-actions">
      ${anterior ? `<a class="btn btn-ghost" href="${anterior}">Aula anterior</a>` : `<a class="btn btn-ghost" href="../${curso.slug === "ia-privada" ? "ia-privada.html" : "escritorios.html"}">Voltar ao curso</a>`}
      ${proxima ? `<a class="btn btn-primary" href="${proxima}">Próxima aula</a>` : `<a class="btn btn-primary" href="../${curso.slug === "ia-privada" ? "ia-privada.html" : "escritorios.html"}#prova">Ir para a prova</a>`}
    </p>
  </div></section>
</main>
<footer><div class="wrap"><p class="legal-line">Certificado garantido após as aulas e a aprovação no quiz. Certificado de curso livre. Não reconhecido pelo MEC.</p></div></footer>
</body>
</html>`;
    await writeFile(join(root, "academy", curso.slug, id + ".html"), pagina);
  }
  console.log("gerado", curso.arquivo, "aulas", aulas.length, "quiz", questoes.length);
}
