/* inicio.js — página inicial (index.html e en/index.html).
   Todo texto visível está no HTML (o i18n traduz de lá); aqui ficam os desenhos geométricos e as trocas de estado. */
(function () {
  "use strict";
  var EN = /^en\b/i.test(document.documentElement.lang);
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var LOJA = window.TRUSTIO_PERGUNTA;
  // Com "Reduzir movimento" ligado no aparelho, tudo começa parado; quem tocar em "Ativar movimento" escolhe ver.
  // Sem essa configuração tudo se move, e o mesmo botão para.
  var sistema = window.matchMedia("(prefers-reduced-motion: reduce)"), escolha = null; // "sim", "nao" ou nada
  try { escolha = localStorage.getItem("trustio_movimento"); } catch (e) { /* sem armazenamento: vale só nesta visita */ }
  var reduzido = { get matches() { return escolha === "nao" || (sistema.matches && escolha !== "sim"); } };
  var filtroLigado = true, plano = 1, ondas = [];
  // Um anel de cada vez: acender em sequência faria a tela piscar, um risco para quem tem fotossensibilidade.
  var ultimaOnda = -9999, onda = function () { var n = performance.now(); if (n - ultimaOnda > 2400) { ultimaOnda = n; ondas.push(n); } };

  // ---------------------------------------------------------------- pergunta
  var campo = $("#q"), digitando = 0, exemplo = "";
  var toque = window.matchMedia("(hover: none) and (pointer: coarse)");
  // O exemplo é "digitado" aos poucos; quem não espera a animação leva o texto inteiro.
  function completar() {
    if (!digitando) return;
    clearInterval(digitando); digitando = 0;
    campo.value = exemplo;
  }
  function mostrar(estado) {
    $("[data-exemplos]").hidden = estado === "enviada";
    $("[data-enviada]").hidden = estado !== "enviada";
    $("[data-nota]").hidden = estado !== "inicio";
    $("[data-aviso]").hidden = estado !== "vazia";
    $("[data-guardada]").hidden = true;
  }
  // Quem já tem conta aberta neste navegador vai direto ao chat.
  function temSessao() {
    try { return Object.keys(localStorage).some(function (k) { return /^sb-.+-auth-token$/.test(k); }); } catch (e) { return false; }
  }
  $("[data-ask]").addEventListener("submit", function (e) {
    e.preventDefault();
    completar();
    if (!campo.value.trim()) { mostrar("vazia"); campo.focus(); return; }
    var guardou = LOJA.guardar(campo.value);
    if (guardou && temSessao()) { location.href = $("[data-ask]").dataset.chat; return; }
    onda();
    mostrar("enviada");
    $("[data-guardada]").hidden = !guardou;
    // No celular o teclado cobriria o próximo passo: fecha o teclado e mostra o botão de criar conta.
    if (toque.matches) { campo.blur(); $("[data-enviada]").scrollIntoView({ block: "center" }); }
  });
  campo.addEventListener("focus", completar);
  campo.addEventListener("input", function () {
    mostrar("inicio");
    if (!campo.value.trim()) LOJA.apagar();
  });
  $("[data-apagar]").addEventListener("click", function () { LOJA.apagar(); campo.value = ""; mostrar("inicio"); campo.focus(); });
  // Escreveu e foi direto para o cadastro ou o login: a pergunta vai junto.
  $$("a[href*='cadastro.html'],a[href*='entrar.html']").forEach(function (a) {
    a.addEventListener("click", function () { completar(); if (campo.value.trim()) LOJA.guardar(campo.value); });
  });
  $$("[data-exemplos] button").forEach(function (b) {
    b.addEventListener("click", function () {
      var i = 0;
      clearInterval(digitando); digitando = 0;
      exemplo = b.textContent.trim();
      mostrar("inicio");
      if (reduzido.matches) { campo.value = exemplo; return; }
      digitando = setInterval(function () {
        i += 2;
        campo.value = exemplo.slice(0, i);
        if (i >= exemplo.length) completar();
      }, 22);
    });
  });

  // ---------------------------------------------------------------- menu do celular
  var menu = $("[data-menu]");
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) menu.open = false; });
  document.addEventListener("click", function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  menu.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); } });

  // ---------------------------------------------------------------- filtro (escolher um tema também tira o filtro)
  var secao = $("[data-filtro]"), tema = 0;
  function pintarFiltro() {
    secao.classList.toggle("ligado", filtroLigado);
    $("[data-chave]").setAttribute("aria-checked", String(filtroLigado));
    $$("[data-se]").forEach(function (n) { n.hidden = (n.dataset.se === "ligado") !== filtroLigado; });
    $$("[data-resposta]").forEach(function (n, i) { n.hidden = filtroLigado || i !== tema; });
    $$("[data-tema]").forEach(function (n, i) { n.setAttribute("aria-pressed", String(i === tema)); });
    desenhar();
  }
  $("[data-chave]").addEventListener("click", function () { filtroLigado = !filtroLigado; pintarFiltro(); });
  $("[data-tirar]").addEventListener("click", function () { filtroLigado = false; pintarFiltro(); $("[data-chave]").focus({ preventScroll: true }); });
  $$("[data-tema]").forEach(function (b, i) { b.addEventListener("click", function () { tema = i; filtroLigado = false; pintarFiltro(); }); });

  // No celular, exemplos e temas rolam de lado: quem chega pelo teclado vê o item inteiro.
  // Rola só a linha; scrollIntoView mexeria também na página.
  [$("[data-exemplos]"), $(".temas")].forEach(function (linha) {
    linha.addEventListener("focusin", function (e) {
      if (!e.target.matches(":focus-visible")) return;
      var b = e.target.getBoundingClientRect(), l = linha.getBoundingClientRect();
      var antes = b.left - 24 - l.left, depois = b.right + 24 - l.right;
      if (antes < 0) linha.scrollLeft += antes;
      else if (depois > 0) linha.scrollLeft += Math.min(antes, depois);
    });
  });

  // ---------------------------------------------------------------- planos
  var DIAS = [0, 7, 31, 365], botoes = $$("[data-plano]"), centavos = +botoes[plano].dataset.centavos, conta = 0;
  function escreverPreco() {
    var v = centavos % 100 ? (centavos / 100).toFixed(2) : String(Math.round(centavos / 100));
    $("[data-preco]").textContent = EN ? v : v.replace(".", ",");
  }
  function meta(i, m) { return DIAS[plano] === 31 ? (m === 0 ? 1 : .5) : i < DIAS[plano] ? 1 : 0; }
  botoes.forEach(function (b, i) {
    b.addEventListener("click", function () {
      if (i === plano) return;
      plano = i;
      botoes.forEach(function (x, j) { x.setAttribute("aria-pressed", String(j === i)); });
      $$("[data-painel]").forEach(function (p, j) { p.hidden = j !== i; });
      $$("[data-linha]").forEach(function (p, j) { p.hidden = j !== i; });
      pontosAno.forEach(function (p, k) { p.de = p.v; p.para = meta(k, p.m); });
      anoT = performance.now();
      cancelAnimationFrame(conta);
      var de = centavos, para = +b.dataset.centavos, t0 = performance.now();
      if (reduzido.matches) { centavos = para; escreverPreco(); desenhar(); return; }
      (function passo(n) {
        var k = Math.max(0, Math.min(1, (n - t0) / 420)), e = 1 - Math.pow(1 - k, 3);
        centavos = k < 1 ? Math.round((de + (para - de) * e) / 10) * 10 : para;
        escreverPreco();
        if (k < 1) conta = requestAnimationFrame(passo);
      })(t0);
      desenhar();
    });
  });

  // ---------------------------------------------------------------- CNPJ
  var copiar = $("[data-copiar]"), voltaCopiar = 0;
  function copiou() {
    $("[data-copiar-antes]").hidden = true; $("[data-copiar-ok]").hidden = false;
    clearTimeout(voltaCopiar);
    voltaCopiar = setTimeout(function () { $("[data-copiar-antes]").hidden = false; $("[data-copiar-ok]").hidden = true; }, 2200);
  }
  function copiarAntigo(texto) {
    var c = document.createElement("textarea");
    c.value = texto; c.className = "so-leitor"; c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c); c.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { /* navegador sem cópia */ }
    c.remove(); copiar.focus({ preventScroll: true });
    if (ok) copiou();
  }
  copiar.addEventListener("click", function () {
    var texto = copiar.dataset.copiar;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(copiou, function () { copiarAntigo(texto); });
    else copiarAntigo(texto);
  });

  // ---------------------------------------------------------------- desenhos geométricos
  // Uma ideia só: o quarto de círculo, a curva do símbolo da Trustio. Cada peça gira de 90 em 90 graus;
  // soltas são desordem, giradas juntas formam círculos, leques e folhas.
  var MAPA = "0 1q5sa9s 7n94g74 7n9qxa8 ornb0xds d5jevjsw s27tfny8 s27tnqps s27to074 s27to0zk s27to3c0 s27to3cg 68hqlcquw cgzh6phq6 cgzh6phq7 oxyydezgf cgzh6phq7 cgzh6phq6 1j8v5jb3w 1dzg6q1h4 vkhsvlk 7w4g7w0 1z141y8 hra0gw hra0gw hra0gw 4fti3k 27wr1c 27wr0g 27wr0g 27wr0g 27wqyo 27wqyo jz6dc 9zi80 4zg1s 4z3eo 2ghs0 2ghs0 9y6tc jxs74 13vke8 27r4sg jcpog 4dbls 18y68 18y68 0".split(" ");
  var fluxo = [], brasil = [], pontosAno = [], fora = [], anoT = -9, porta = 1, VOLTA = Math.PI / 2;
  var a = 7, sorteio = function () { a = (a * 16807) % 2147483647; return a / 2147483647; };
  (function semear() {
    var i;
    for (var l = 0; l < 7; l++) for (i = 0; i < 18; i++) { var u = (i + (l * .382) % 1) / 18; fluxo.push({ l: l, u: u, falta: 0, g: 0, tipo: (i * 2 + l * 3) % 4 }); }
    MAPA.forEach(function (linha, y) {
      var b = parseInt(linha, 36).toString(2).padStart(46, "0");
      for (var x = 0; x < 46; x++) if (b[x] === "1") brasil.push([x + .5, y + .5]);
    });
    [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].forEach(function (dias, m) {
      for (var d = 0; d < dias; d++) { var v = meta(pontosAno.length, m); pontosAno.push({ m: m, d: d, v: v, de: v, para: v }); }
    });
    for (i = 0; i < 64; i++) fora.push({ x: sorteio(), y: sorteio(), a: sorteio() * 6.28, v: 12 + sorteio() * 18, g: sorteio() * 6.28, r: 5 + sorteio() * 5, tipo: i % 4 });
  })();

  function pontos(g, cor, lista) {
    g.fillStyle = cor; g.beginPath();
    for (var i = 0; i < lista.length; i++) { var p = lista[i]; g.moveTo(p[0] + p[2], p[1]); g.arc(p[0], p[1], p[2], 0, 6.2832); }
    g.fill();
  }
  // Quarto de círculo num quadrado de lado "l" centrado em x, y. No meio do giro ele encolhe para caber no próprio quadrado.
  function quarto(g, x, y, l, giro, dentro) {
    var c = Math.cos(giro), n = Math.sin(giro), e = l / (Math.abs(c) + Math.abs(n)), m = e / 2;
    var px = x + (-m * c + m * n), py = y + (-m * n - m * c), r = e * (dentro || 1);
    g.moveTo(px, py); g.lineTo(px + r * c, py + r * n); g.arc(px, py, r, giro, giro + VOLTA); g.lineTo(px, py);
  }
  // As quatro peças soltas: círculo, quadrado, meio círculo e quarto de círculo, todas com meia largura "r".
  function peca(g, tipo, x, y, r, giro) {
    if (tipo === 0) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); return; }
    if (tipo === 3) { quarto(g, x, y, r * 2, giro); return; }
    var c = Math.cos(giro), n = Math.sin(giro);
    if (tipo === 2) { var ox = x + n * r / 2, oy = y - c * r / 2; g.moveTo(ox + r * c, oy + r * n); g.arc(ox, oy, r, giro, giro + Math.PI); g.closePath(); return; }
    var k = r * .88; c *= k; n *= k;
    g.moveTo(x - c + n, y - n - c); g.lineTo(x + c + n, y + n - c); g.lineTo(x + c - n, y + n + c); g.lineTo(x - c - n, y - n + c); g.closePath();
  }
  // Quadrado de cantos redondos: "canto" vai de 0 (quadrado) a 1 (círculo).
  function quadro4(g, x, y, r, canto, giro) {
    if (canto > .97) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); return; }
    var k = r * canto, m = r - k, c = Math.cos(giro), n = Math.sin(giro);
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (q, i) {
      var px = x + (q[0] * c - q[1] * n) * m, py = y + (q[0] * n + q[1] * c) * m, a0 = giro + i * VOLTA;
      if (i) g.lineTo(px + k * Math.cos(a0), py + k * Math.sin(a0)); else g.moveTo(px + k * Math.cos(a0), py + k * Math.sin(a0));
      g.arc(px, py, k, a0, a0 + VOLTA);
    });
    g.closePath();
  }
  var suave = function (k) { k = Math.max(0, Math.min(1, k)); return k < .5 ? 8 * k * k * k * k : 1 - Math.pow(-2 * k + 2, 4) / 2; };
  // Para que canto cada peça aponta em cada figura (0 a 3, no sentido do relógio).
  var par = function (n) { return ((n % 2) + 2) % 2; };
  var circulo = function (i, j) { return par(i) ? (par(j) ? 0 : 3) : (par(j) ? 1 : 2); };
  var FIGURAS = [
    circulo,
    function (i, j) { return par(j) ? 3 : 0; },                    // ondas
    function (i, j) { return circulo(i + 1, j + 1); },              // círculos trocados de lugar
    function (i, j) { return par(i + j) ? 0 : 2; },                 // folhas
    function (i, j) { return (circulo(i, j) + 1) % 4; }             // cata-ventos
  ];
  // Um painel de peças que começa em desordem e passa de figura em figura, em onda a partir do centro.
  function painel(colunas, linhas, espera) {
    var lista = [];
    for (var j = 0; j < linhas; j++) for (var i = 0; i < colunas; i++) {
      // "c" conta do centro, sempre de dois em dois: assim os círculos fecham inteiros nas bordas de um painel estreito.
      var c = i - 2 * Math.round(colunas / 4), o = Math.floor(sorteio() * 4);
      lista.push({ i: i, j: j, c: c, de: o, para: o, t: -9, demora: Math.hypot(i - colunas / 2 + .5, (j + .5) * 1.2) * .075, branco: 0, cima: false });
    }
    return { colunas: colunas, linhas: linhas, lista: lista, figura: -1, troca: 0, espera: espera };
  }
  function girar(p, para, quando) { p.de = anguloDe(p, quando); p.para = para; p.t = quando; }
  function anguloDe(p, t) { return p.de + (p.para - p.de) * suave((t - p.t) / .95); }
  // Girando, há um vão fino entre as peças; parada, a figura fecha sem emenda.
  function encaixe(p, t, torce) { return 1.004 - .02 * Math.max(1 - suave((t - p.t - .9) / .5), Math.min(1, Math.abs(torce) * 20)); }
  function compor(q, t, parado) {
    if (parado) { q.lista.forEach(function (p) { p.de = p.para = FIGURAS[0](p.c, p.j); p.t = -9; }); q.figura = 0; q.troca = -9; return; } // ao ativar o movimento, a próxima figura já entra
    if (q.figura < 0 ? t - 4 > .35 : t - q.troca > q.espera) {
      q.figura = (q.figura + 1) % FIGURAS.length; q.troca = t; q.lista.forEach(function (p) { p.falta = true; });
    }
    q.lista.forEach(function (p) {
      if (!p.falta || t - q.troca < p.demora) return;
      p.falta = false;
      var alvo = FIGURAS[q.figura](p.c, p.j), anda = (((alvo - p.para) % 4) + 4) % 4; // sempre no sentido do relógio
      if (anda) girar(p, p.para + anda, t);
    });
  }

  // Movimento da pessoa: "inclina" é a inclinação do celular (-1 a 1, em relação a como ela o segura);
  // "empuxo" é o tranco que a rolagem e o arrasto dão em todos os desenhos, como se o celular inclinasse.
  // Assim há movimento mesmo sem o sensor.
  var inclina = { x: 0, y: 0, alvoX: 0, alvoY: 0 }, empuxo = { x: 0, y: 0 };
  var limitar = function (v) { return Math.max(-1, Math.min(1, v)); };
  // O ponteiro ou o dedo empurra os pontos que estão perto dele. O dedo cobre a tela: empurra mais e mais longe,
  // e o toque ainda solta um anel que corre pelo desenho.
  function empurrar(s, x, y, raio, forca) {
    if (!s.m && !s.anel) return [x, y];
    var mx = 0, my = 0, dx, dy, d, k;
    if (s.m) {
      var alcance = s.dedo ? raio * 1.5 : raio;
      dx = x - s.m.x; dy = y - s.m.y; d = Math.hypot(dx, dy);
      if (d < alcance && d > .01) { k = (1 - d / alcance) * (s.dedo ? forca * 1.7 : forca) * s.f / d; mx = dx * k; my = dy * k; }
    }
    if (s.anel) {
      dx = x - s.anel.x; dy = y - s.anel.y; d = Math.hypot(dx, dy); k = Math.abs(d - s.anel.r);
      if (k < 50 && d > .01) { k = (1 - k / 50) * Math.min(16, forca * .8) * Math.min(1, s.anel.r / 70) * (1 - s.anel.r / 480) / d; mx += dx * k; my += dy * k; }
    }
    return [x + mx, y + my];
  }

  function misturar(a, b, k) { return "rgb(" + a.map(function (x, i) { return Math.round(x + (b[i] - x) * k); }).join() + ")"; }
  // Azuis da marca, em pares: a peça e o miolo dela.
  var TONS = [[[37, 99, 235], [94, 167, 255]], [[18, 51, 107], [37, 99, 235]], [[94, 167, 255], [15, 39, 81]], [[23, 63, 134], [5, 7, 11]],
    [[37, 99, 235], [15, 39, 81]], [[15, 39, 81], [63, 127, 240]], [[63, 127, 240], [244, 246, 250]]];

  var CENAS = {
    mosaico: function (s, g, t, dt) {
      var linhas = 4, u = s.h / linhas, colunas = 2 * Math.ceil(s.w / u / 2 + .5), q = s.painel;
      if (!q || q.colunas !== colunas) { q = s.painel = painel(colunas, linhas, 3.6); if (t > 5) q.troca = t - 9; }
      compor(q, t, dt > 1);
      var agora = performance.now(), x0 = s.w / 2 - colunas / 2 * u, torce = (inclina.x + inclina.y) * .22;
      ondas = ondas.filter(function (o) { return agora - o < 2200; });
      q.lista.forEach(function (p) {
        var x = x0 + (p.i + .5) * u, y = (p.j + .5) * u;
        // Ponteiro ou dedo: a peça tocada dá mais um quarto de volta e sai da figura; a próxima figura a recolhe.
        var sobre = !!s.m && !s.solto && Math.abs(s.m.x - x) < u / 2 && Math.abs(s.m.y - y) < u / 2;
        if (sobre && !p.cima && t - p.t > .6) { girar(p, p.para + 1, t); p.branco = 1; }
        p.cima = sobre;
        p.branco = Math.max(0, p.branco - (dt < 1 ? dt * 1.1 : 1));
        // Uma pergunta enviada acende as peças em anel, do campo para fora.
        var luz = p.branco, d = Math.hypot(x - s.w / 2, y);
        ondas.forEach(function (o) { luz = Math.max(luz, 1 - Math.abs(d - (agora - o) * .7) / (u * 1.3)); });
        // A cor é do bloco de 2 por 2: quando a figura é o círculo, cada um fecha inteiro em uma cor.
        var bi = Math.floor(p.c / 2), bj = p.j >> 1, tom = ((bi * 3 + bj * 5) % 7 + 7) % 7;
        var giro = anguloDe(p, t) * VOLTA + torce, l = u * encaixe(p, t, torce);
        luz = Math.max(0, luz); luz = luz * luz * (3 - 2 * luz);
        var fundo = misturar(TONS[tom][0], [255, 255, 255], luz), miolo = misturar(TONS[tom][1], [94, 167, 255], luz);
        g.fillStyle = fundo; g.beginPath(); quarto(g, x, y, l, giro); g.fill();
        g.fillStyle = miolo; g.beginPath(); quarto(g, x, y, l, giro, tom % 2 ? .5 : .62); g.fill();
      });
    },
    fluxo: function (s, g, t, dt) {
      var w = s.w, h = s.h, meio = w / 2, vao = h / 7, r = vao * .3, passo = r * 2.7, pistas = [], recuo = r * 1.7, VAO = 1.06, abriu = s.ligado && !filtroLigado;
      s.ligado = filtroLigado;
      porta += ((filtroLigado ? 1 : 0) - porta) * Math.min(1, dt * 7);
      g.fillStyle = "#ffffff"; g.beginPath();
      fluxo.forEach(function (p) { (pistas[p.l] = pistas[p.l] || []).push(p); });
      pistas.forEach(function (pista, l) {
        var y = vao * (l + .5 + inclina.y * .2), parede = meio - recuo;
        pista.forEach(function (p) { p.antes = p.u; });
        // O filtro acabou de sair: a fila se abre em espaços iguais, a partir da última peça. Ninguém anda para trás.
        if (abriu) {
          var ordem = pista.slice().sort(function (a, b) { return a.u - b.u; }), base = ordem[0].u + ((l * .382) % 1) * VAO / 18, sobra = 0;
          ordem.forEach(function (p, i) { p.falta = base + i * VAO / 18 - p.u; sobra = Math.max(sobra, -p.falta); });
          ordem.forEach(function (p) { p.falta += sobra; });
        }
        if (filtroLigado) {
          var fila = pista.filter(function (p) { return p.u * w < meio; }).sort(function (a, b) { return b.u - a.u; });
          // Quem não cabe na fila espera fora da tela.
          var lugar = function (i) { return Math.max(-.1, (parede - i * passo) / w); };
          if (dt > 1) pista.forEach(function (p, i) { p.u = i % 3 ? lugar(i - 1 - Math.floor(i / 3)) : -.1; });
          else {
            fila.forEach(function (p, i) { var lim = lugar(i); p.u = Math.min(p.u + (.1 + (lim - p.u) * 1.6) * dt, lim); });
            pista.forEach(function (p) { if (fila.indexOf(p) < 0) { p.u += .55 * dt; if (p.u > 1.05) p.u = -.1; } });
          }
        } else pista.forEach(function (p) {
          var anda = p.falta * Math.min(1, dt * 3);
          p.falta -= anda;
          p.u += anda + .045 * (1 + inclina.x * .9) * (dt < 1 ? dt : 0); if (p.u > 1.03) p.u -= VAO;
        });
        pista.forEach(function (p) {
          var x = p.u * w, andou = (p.u - p.antes) * w;
          // As peças rolam enquanto andam e se endireitam quando param na fila.
          if (dt < 1 && Math.abs(andou) < w * .2) {
            p.g += andou / r * .55;
            if (Math.abs(andou) < 9 * dt) p.g += (Math.round(p.g / VOLTA) * VOLTA - p.g) * Math.min(1, dt * 5);
          }
          // A fila pressiona o filtro em ondas; inclinar aperta ou solta.
          if (x < parede && dt < 1) x = parede - (parede - x) * (1 - inclina.x * .15 * porta) - (1 + Math.sin(t * 2.2 + (parede - x) * .03 + l * .5)) * Math.min(3, (parede - x) * .06) * porta;
          var o = empurrar(s, x, y, 90, 18);
          peca(g, p.tipo, filtroLigado && x <= parede ? Math.min(o[0], meio - r - 3) : o[0], o[1], r, p.g); // nem empurrada atravessa o filtro
        });
      });
      g.fill();
      var L = h / 2 * (.12 + .88 * porta);
      g.strokeStyle = "#ffffff"; g.lineWidth = 2; g.beginPath(); g.moveTo(meio, 0); g.lineTo(meio, L); g.moveTo(meio, h); g.lineTo(meio, h - L); g.stroke();
    },
    brasil: function (s, g, t) {
      var u = s.w / 46, tons = [[], [], []], sx = 32.03, sy = 34.66;
      brasil.forEach(function (p) {
        // O sinal que sai de São Paulo gira cada peça um quarto de volta por onde passa.
        var d = Math.hypot(p[0] - sx, p[1] - sy), q = (t * 11 - d) / 31, n = Math.floor(q), f = (q - n) * 31;
        var e = Math.max(0, 1 - f / 9) * Math.max(.25, 1 - d / 62), pende = d * u * .04;
        var o = empurrar(s, p[0] * u + inclina.x * pende, p[1] * u + inclina.y * pende, 90, 18);
        tons[e > .5 ? 2 : e > .15 ? 1 : 0].push([o[0], o[1], (circulo(Math.floor(p[0]), Math.floor(p[1])) + n + suave(f / 8)) * VOLTA]);
      });
      ["#2c5a9b", "#4685d2", "#8fc2ff"].forEach(function (cor, i) {
        g.fillStyle = cor; g.beginPath();
        tons[i].forEach(function (p) { quarto(g, p[0], p[1], u * .9, p[2]); });
        g.fill();
      });
      var X = sx * u, Y = sy * u;
      g.fillStyle = "#05070b"; g.beginPath(); g.arc(X, Y, u * 1.7, 0, 6.2832); g.fill();
      pontos(g, "#ffffff", [[X, Y, u * .72]]);
      g.strokeStyle = "#ffffff"; g.lineWidth = 1.5; g.beginPath(); g.arc(X, Y, u * 1.35, 0, 6.2832); g.moveTo(X + u * 1.35, Y); g.lineTo(s.w * .755, Y); g.stroke();
    },
    ano: function (s, g, t, dt) {
      var u = s.w / 31, v = s.h / 12, agora = performance.now(), grupos = {};
      pontosAno.forEach(function (p, i) {
        var k = reduzido.matches ? 1 : Math.max(0, Math.min(1, (agora - anoT - i * 1.3) / 260));
        p.v = p.de + (p.para - p.de) * (1 - Math.pow(1 - k, 3));
        var b = Math.round(p.v * 8);
        var o = empurrar(s, (p.d + .5) * u, (p.m + .5) * v, 70, 9);
        var peso = 1 + .7 * (inclina.x * (p.d / 30 - .5) + inclina.y * (p.m / 11 - .5));
        if (dt < 1) peso *= 1 + .16 * (1 - p.v) * Math.sin(t * 1.8 - (p.d + p.m * 1.7) * .36); // os dias livres passam em onda; os contratados ficam firmes
        var r = u * Math.min(.46, (.2 + p.v * .18) * peso);
        // Dia livre é um ponto; dia contratado cresce, vira quadro e dá um quarto de volta ao mudar.
        (grupos[b] = grupos[b] || []).push([Math.max(r, Math.min(s.w - r, o[0])), Math.max(r, Math.min(s.h - r, o[1])), r, 1 - .62 * p.v, p.v * VOLTA]);
      });
      var vazio = [190, 201, 218], meio = [137, 170, 243], cheio = [37, 99, 235];
      Object.keys(grupos).forEach(function (b) { var x = b / 8; 
        g.fillStyle = x < .5 ? misturar(vazio, meio, x * 2) : misturar(meio, cheio, x * 2 - 1); g.beginPath();
        grupos[b].forEach(function (p) { quadro4(g, p[0], p[1], p[2], p[3], p[4]); });
        g.fill();
      });
    },
    cerca: function (s, g, t, dt) {
      var w = s.w, h = s.h, S = Math.min(w, h) * .58, x0 = (w - S) / 2, y0 = (h - S) / 2, folga = 14, soltas = [];
      var dentro = function (a, b) { return a > x0 - folga && a < x0 + S + folga && b > y0 - folga && b < y0 + S + folga; };
      // O perímetro barra: quem cairia dentro fica encostado do lado de fora.
      var barrar = function (x, y) {
        if (!dentro(x, y)) return [x, y];
        var e = x - x0 + folga, d = x0 + S + folga - x, c = y - y0 + folga, b = y0 + S + folga - y, k = Math.min(e, d, c, b);
        return k === e ? [x0 - folga, y] : k === d ? [x0 + S + folga, y] : k === c ? [x, y0 - folga] : [x, y0 + S + folga];
      };
      fora.slice(0, w < 480 ? 34 : 64).forEach(function (p) {
        var B = p.r * 1.3; // as quinas da peça não passam da borda do desenho
        var x = p.x * w, y = p.y * h, vx = Math.cos(p.a) * p.v, vy = Math.sin(p.a) * p.v, lugar = barrar(x, y);
        // Proporcional à velocidade de cada um: quem vai a favor acelera, quem volta demora, ninguém fica preso na borda.
        var ix = inclina.x * Math.abs(vx) * .8, iy = inclina.y * Math.abs(vy) * .8;
        x = lugar[0]; y = lugar[1];
        if (dt < 1) {
          // Quem está fora escorrega com a inclinação, bate no perímetro e não entra.
          if (dentro(x + (vx + ix) * dt, y)) { vx = -vx; ix = 0; }
          if (dentro(x, y + (vy + iy) * dt)) { vy = -vy; iy = 0; }
          x += (vx + ix) * dt; y += (vy + iy) * dt;
          if (x < B || x > w - B) vx = -vx;
          if (y < B || y > h - B) vy = -vy;
          x = Math.max(B, Math.min(w - B, x)); y = Math.max(B, Math.min(h - B, y)); p.a = Math.atan2(vy, vx);
        }
        p.x = x / w; p.y = y / h;
        // Resposta na hora: cada ponto se desloca um pouco para o lado que desceu, os mais rápidos mais.
        var q = barrar(Math.max(B, Math.min(w - B, x + inclina.x * p.v * .5)), Math.max(B, Math.min(h - B, y + inclina.y * p.v * .5)));
        var o = empurrar(s, q[0], q[1], 80, 22);
        o = barrar(Math.max(B, Math.min(w - B, o[0])), Math.max(B, Math.min(h - B, o[1])));
        if (dt < 1) p.g += dt * p.v * .035;
        soltas.push([p.tipo, o[0], o[1], p.r, p.g]);
      });
      g.fillStyle = "#54719e"; g.beginPath();
      soltas.forEach(function (p) { peca(g, p[0], p[1], p[2], p[3], p[4]); });
      g.fill();
      // Fora, peças soltas; dentro, as mesmas peças em ordem.
      var n = 6, borda = S * .09, u = (S - borda * 2) / n, q = s.painel = s.painel || painel(n, n, 4.4);
      compor(q, t, dt > 1);
      ["#2563eb", "#5ea7ff"].forEach(function (cor, k) {
        g.fillStyle = cor; g.beginPath();
        q.lista.forEach(function (p) { if (((Math.floor(p.c / 2) + (p.j >> 1)) & 1) === k) quarto(g, x0 + borda + (p.i + .5) * u, y0 + borda + (p.j + .5) * u, u * encaixe(p, t, 0), anguloDe(p, t) * VOLTA); });
        g.fill();
      });
      g.strokeStyle = "#ffffff"; g.lineWidth = 1.5; g.beginPath();
      if (g.roundRect) g.roundRect(x0, y0, S, S, 28); else g.rect(x0, y0, S, S);
      g.stroke();
    }
  };

  // Cada desenho só roda enquanto está na tela; com movimento reduzido, um quadro parado.
  var inicio = performance.now(), quadro = 0;
  var telas = $$("canvas[data-cena]").map(function (el) { return { el: el, pinta: CENAS[el.dataset.cena], visivel: true, m: null, f: 0, solto: true, dedo: false, anel: null }; });
  function ajustar(s) {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    s.w = s.el.clientWidth || 1; s.h = s.el.clientHeight || 1;
    s.el.width = Math.round(s.w * d); s.el.height = Math.round(s.h * d);
    s.g = s.el.getContext("2d"); s.g.setTransform(d, 0, 0, d, 0, 0);
  }
  function pintar(s, t, dt) { s.g.clearRect(0, 0, s.w, s.h); s.pinta(s, s.g, t, dt); }
  // Entrada e saída suaves: o empurrão cresce ao tocar e some depois que o dedo sai.
  var dedo = null, leitura = null, repouso = null;
  function amaciar(dt) {
    var k = Math.min(1, dt * 7);
    var sx = 0, sy = 0;
    if (leitura) {
      // O repouso acompanha devagar: quem muda de posição não fica com o desenho torto.
      repouso.x += (leitura.x - repouso.x) * dt / 8; repouso.y += (leitura.y - repouso.y) * dt / 8;
      sx = (leitura.x - repouso.x) * 2.4; sy = (leitura.y - repouso.y) * 2.4;
    }
    inclina.alvoX = limitar(sx + empuxo.x); inclina.alvoY = limitar(sy + empuxo.y);
    empuxo.x *= Math.exp(-dt * 3); empuxo.y *= Math.exp(-dt * 3);
    inclina.x += (inclina.alvoX - inclina.x) * k; inclina.y += (inclina.alvoY - inclina.y) * k;
    telas.forEach(function (s) {
      s.f = Math.max(0, Math.min(1, s.f + (s.solto ? -3 : 9) * dt));
      if (s.solto && !s.f) s.m = null;
      if (s.anel && (s.anel.r += dt * 420) > 480) s.anel = null;
    });
  }
  function desenhar() {
    cancelAnimationFrame(quadro);
    if (reduzido.matches) { telas.forEach(function (s) { pintar(s, 12, 9); }); return; }
    var antes = performance.now();
    quadro = requestAnimationFrame(function passo(n) {
      var dt = Math.max(0, Math.min((n - antes) / 1000, .05)), algum = false;
      antes = n;
      amaciar(dt);
      telas.forEach(function (s) { if (s.visivel) { algum = true; pintar(s, (n - inicio) / 1000 + 4, dt); } });
      if (algum) quadro = requestAnimationFrame(passo);
    });
  }
  telas.forEach(function (s) {
    ajustar(s);
    // O dedo é tratado abaixo: durante a rolagem o navegador cancela os eventos de ponteiro dele.
    s.el.addEventListener("pointermove", function (e) { if (e.pointerType !== "touch") mirar(s, e); });
    s.el.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") s.solto = true; });
  });
  function mirar(s, e) {
    var b = s.el.getBoundingClientRect();
    s.m = { x: (e.clientX - b.left) * s.w / b.width, y: (e.clientY - b.top) * s.h / b.height };
    s.solto = false; s.dedo = !!e.identifier || e.identifier === 0;
  }

  // ---------------------------------------------------------------- dedo, rolagem e inclinação do celular
  // Tudo passivo: nada aqui impede a página de rolar.
  var abertura = telas[0];
  function tocar(e) {
    var d = e.touches[0];
    if (!d || reduzido.matches) return;
    telas.forEach(function (s) { if (s.visivel) mirar(s, d); });
    if (e.type === "touchstart" || !dedo || dedo.id !== d.identifier) {
      dedo = { id: d.identifier, x: d.clientX, t: e.timeStamp, naAbertura: d.target === abertura.el };
      if (e.type === "touchstart") telas.forEach(function (s) {
        if (s.el !== d.target || !s.m) return;
        s.anel = { x: s.m.x, y: s.m.y, r: 0 };
        if (dedo.naAbertura) onda();
      });
    } else {
      var andou = d.clientX - dedo.x;
      empuxo.x = limitar(empuxo.x + andou * .014);
      dedo.x = d.clientX; dedo.t = e.timeStamp;
    }
  }
  function soltar(e) { if (!e.touches.length) { dedo = null; telas.forEach(function (s) { s.solto = true; }); } }
  window.addEventListener("touchstart", tocar, { passive: true });
  window.addEventListener("touchmove", tocar, { passive: true });
  window.addEventListener("touchend", soltar, { passive: true });
  window.addEventListener("touchcancel", soltar, { passive: true });
  var rolagem = window.scrollY;
  window.addEventListener("scroll", function () {
    var andou = window.scrollY - rolagem;
    rolagem = window.scrollY;
    if (Math.abs(andou) > 600) return; // salto por link do menu, não rolagem
    empuxo.y = limitar(empuxo.y + andou * .01);
  }, { passive: true });

  // Para onde a gravidade aponta na tela, comparada com a posição em que a pessoa costuma segurar o aparelho.
  function inclinar(e) {
    if (e.beta === null || e.gamma === null || reduzido.matches) return;
    var beta = e.beta * Math.PI / 180, gama = e.gamma * Math.PI / 180;
    var dx = Math.cos(beta) * Math.sin(gama), dy = Math.sin(beta);
    var angulo = ((window.screen.orientation ? window.screen.orientation.angle : window.orientation) || 0) * Math.PI / 180;
    var x = dx * Math.cos(angulo) + dy * Math.sin(angulo), y = dy * Math.cos(angulo) - dx * Math.sin(angulo);
    if (!repouso || repouso.angulo !== angulo) repouso = { x: x, y: y, angulo: angulo };
    leitura = { x: x, y: y };
  }
  var Sensor = window.DeviceOrientationEvent, pedir = $("[data-inclinar]");
  var sensorLigado = false;
  function ligarSensor() {
    if (sensorLigado || !Sensor || !toque.matches || reduzido.matches) return;
    sensorLigado = true;
    window.addEventListener("deviceorientation", inclinar);
    // No Android o sinal chega sozinho. No iPhone o sistema só libera depois de um toque e de um "Permitir":
    // o botão aparece quando nenhum sinal chegou.
    setTimeout(function () { pedir.hidden = reduzido.matches || !!repouso || typeof Sensor.requestPermission !== "function"; }, 1200);
    pedir.addEventListener("click", function () {
      Sensor.requestPermission().then(function (r) {
        if (r !== "granted") return;
        window.removeEventListener("deviceorientation", inclinar);
        window.addEventListener("deviceorientation", inclinar);
      }, function () { /* recusado: segue só com o dedo */ }).then(function () { pedir.hidden = true; });
    });
  }
  ligarSensor();
  var mover = $("[data-mover]");
  function pintarMover() {
    mover.hidden = false;
    $("[data-mover-ligar]").hidden = !reduzido.matches; $("[data-mover-parar]").hidden = reduzido.matches;
    mover.parentNode.classList.toggle("parado", reduzido.matches && escolha !== "nao");
    if (reduzido.matches) pedir.hidden = true;
  }
  mover.addEventListener("click", function () {
    escolha = reduzido.matches ? "sim" : "nao";
    try { localStorage.setItem("trustio_movimento", escolha); } catch (e) { /* vale só nesta visita */ }
    pintarMover(); ligarSensor(); desenhar();
  });
  pintarMover();
  if (window.ResizeObserver) {
    var medida = new ResizeObserver(function () { telas.forEach(ajustar); desenhar(); });
    telas.forEach(function (s) { medida.observe(s.el); });
  }
  if (window.IntersectionObserver) {
    var vista = new IntersectionObserver(function (es) {
      es.forEach(function (e) { telas.forEach(function (s) { if (s.el === e.target) s.visivel = e.isIntersecting; }); });
      desenhar();
    }, { rootMargin: "80px" });
    telas.forEach(function (s) { vista.observe(s.el); });
  }
  if (sistema.addEventListener) sistema.addEventListener("change", function () { pintarMover(); ligarSensor(); desenhar(); });
  desenhar();
})();
