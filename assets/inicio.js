/* inicio.js — página inicial (index.html e en/index.html).
   Todo texto visível está no HTML (o i18n traduz de lá); aqui ficam os desenhos em pontos e as trocas de estado. */
(function () {
  "use strict";
  var EN = /^en\b/i.test(document.documentElement.lang);
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var LOJA = window.TRUSTIO_PERGUNTA;
  // Com "Reduzir movimento" ligado no aparelho, tudo começa parado; quem tocar em "Ativar movimento" escolhe ver.
  var sistema = window.matchMedia("(prefers-reduced-motion: reduce)"), escolheuMover = false;
  try { escolheuMover = localStorage.getItem("trustio_movimento") === "sim"; } catch (e) { /* sem armazenamento: vale só nesta visita */ }
  var reduzido = { get matches() { return sistema.matches && !escolheuMover; } };
  var filtroLigado = true, plano = 1, ondas = [];
  var onda = function () { ondas.push(performance.now()); };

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
    onda();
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
      onda();
      digitando = setInterval(function () {
        i += 2;
        campo.value = exemplo.slice(0, i);
        if (i % 16 === 0) onda();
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

  // ---------------------------------------------------------------- desenhos em pontos
  var MAPA = "0 1q5sa9s 7n94g74 7n9qxa8 ornb0xds d5jevjsw s27tfny8 s27tnqps s27to074 s27to0zk s27to3c0 s27to3cg 68hqlcquw cgzh6phq6 cgzh6phq7 oxyydezgf cgzh6phq7 cgzh6phq6 1j8v5jb3w 1dzg6q1h4 vkhsvlk 7w4g7w0 1z141y8 hra0gw hra0gw hra0gw 4fti3k 27wr1c 27wr0g 27wr0g 27wr0g 27wqyo 27wqyo jz6dc 9zi80 4zg1s 4z3eo 2ghs0 2ghs0 9y6tc jxs74 13vke8 27r4sg jcpog 4dbls 18y68 18y68 0".split(" ");
  var esfera = [], fluxo = [], brasil = [], pontosAno = [], fora = [], anoT = -9, porta = 1;
  (function semear() {
    var i, a = 7, n = 7600, ouro = Math.PI * (3 - Math.sqrt(5));
    var sorteio = function () { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (i = 0; i < n; i++) {
      var y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), th = ouro * i;
      esfera.push([y, r * Math.cos(th), r * Math.sin(th)]);
    }
    for (var l = 0; l < 17; l++) for (i = 0; i < 34; i++) { var u = (i + (l * .382) % 1) / 34; fluxo.push({ l: l, h: u, u: u, v: .045 }); }
    MAPA.forEach(function (linha, y) {
      var b = parseInt(linha, 36).toString(2).padStart(46, "0");
      for (var x = 0; x < 46; x++) if (b[x] === "1") brasil.push([x + .5, y + .5]);
    });
    [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].forEach(function (dias, m) {
      for (var d = 0; d < dias; d++) { var v = meta(pontosAno.length, m); pontosAno.push({ m: m, d: d, v: v, de: v, para: v }); }
    });
    for (i = 0; i < 150; i++) fora.push({ x: sorteio(), y: sorteio(), a: sorteio() * 6.28, v: 14 + sorteio() * 20 });
  })();

  function pontos(g, cor, lista) {
    g.fillStyle = cor; g.beginPath();
    for (var i = 0; i < lista.length; i++) { var p = lista[i]; g.moveTo(p[0] + p[2], p[1]); g.arc(p[0], p[1], p[2], 0, 6.2832); }
    g.fill();
  }
  // Movimento da pessoa: "inclina" é a inclinação do celular (-1 a 1, em relação a como ela o segura);
  // "giro" é o quanto o globo rodou com o dedo e com a rolagem; "empuxo" é o tranco que a rolagem e o arrasto dão
  // em todos os desenhos, como se o celular inclinasse. Assim há movimento mesmo sem o sensor.
  var inclina = { x: 0, y: 0, alvoX: 0, alvoY: 0 }, giro = { x: 0, y: 0, vx: 0 }, empuxo = { x: 0, y: 0 };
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

  var CENAS = {
    globo: function (s, g, t) {
      var w = s.w, h = s.h, R = Math.max(w * .6, 420), cx = w / 2, cy = R + 24;
      var rola = t * .05 + giro.y + inclina.y * .35, vira = giro.x + inclina.x * .5;
      var c = Math.cos(rola), n = Math.sin(rola), cv = Math.cos(vira), nv = Math.sin(vira);
      g.strokeStyle = "rgba(94,167,255,.5)"; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.stroke();
      var agora = performance.now(), tons = [[], [], [], []], quentes = [];
      ondas = ondas.filter(function (q) { return agora - q < 1800; });
      esfera.forEach(function (p) {
        var y = p[1] * c - p[2] * n;
        if (y < 0) return;
        var fundo = p[1] * n + p[2] * c, z = fundo * cv - p[0] * nv;
        if (z < .02) return;
        var sx = cx + (p[0] * cv + fundo * nv) * R, sy = cy - y * R;
        if (sy > h + 6 || sx < -6 || sx > w + 6) return;
        var r = 1 + z * 2.6, quente = false, dc = Math.hypot(sx - cx, sy + 40);
        ondas.forEach(function (q) { var e = Math.abs(dc - (agora - q) * .75); if (e < 46) { r += (1 - e / 46) * 2; quente = true; } });
        var o = empurrar(s, sx, sy, 130, 26);
        if (o[1] < sy) o[1] = (o[1] + sy) / 2; // para cima empurra menos: o alto do desenho cortaria os pontos
        (quente ? quentes : tons[Math.min(3, (z * 5) | 0)]).push([o[0], o[1], r]);
      });
      ["#34609c", "#4279c0", "#5096ec", "#5ea7ff"].forEach(function (k, i) { pontos(g, k, tons[i]); });
      pontos(g, "#ffffff", quentes);
    },
    fluxo: function (s, g, t, dt) {
      var w = s.w, h = s.h, meio = w / 2, vao = h / 17, r = Math.max(2, Math.min(3.4, vao * .2)), passo = r * 3.1, saida = [], pistas = [];
      porta += ((filtroLigado ? 1 : 0) - porta) * Math.min(1, dt * 7);
      fluxo.forEach(function (p) { (pistas[p.l] = pistas[p.l] || []).push(p); });
      pistas.forEach(function (pista, l) {
        var y = vao * (l + .5 + inclina.y * .25), parede = meio - 14;
        pista.forEach(function (p) { p.h = (p.h + p.v * (1 + inclina.x * 2.4) * (dt < 1 ? dt : 0) + 1) % 1; });
        if (filtroLigado) {
          var fila = pista.filter(function (p) { return p.u * w < meio; }).sort(function (a, b) { return b.u - a.u; });
          if (dt > 1) pista.forEach(function (p, i) { p.u = i % 3 ? Math.max(0, (meio - 14 - i * passo) / w) : -1; });
          else {
            fila.forEach(function (p, i) { var lim = Math.max(0, (meio - 14 - i * passo) / w); p.u = Math.min(p.u + (.1 + (lim - p.u) * 1.6) * dt, lim); });
            pista.forEach(function (p) { if (fila.indexOf(p) < 0) { p.u += .55 * dt; if (p.u > 1.01) p.u = -.01; } });
          }
        } else pista.forEach(function (p) {
          var d = p.h - p.u; if (d > .5) d -= 1; if (d < -.5) d += 1;
          p.u = (p.u + d * Math.min(1, dt * 3) + 1) % 1;
        });
        pista.forEach(function (p) {
          var x = p.u * w;
          // Fila parada no filtro: inclinar para ele aperta os pontos, inclinar para o outro lado solta.
          if (x < parede) {
            var longe = (parede - x) * (1 - (inclina.x * .2 + Math.abs(inclina.y) * .12) * porta);
            // A fila pressiona o filtro em ondas, mesmo sem ninguém mexer.
            if (dt < 1 && x > 0) longe += (1 + Math.sin(t * 2.4 + longe * .045 + l * .4)) * Math.min(5, longe * .12) * porta;
            x = parede - longe;
          }
          var o = empurrar(s, x, y, 90, 20);
          saida.push([filtroLigado && x <= parede ? Math.min(o[0], meio - 6) : o[0], o[1], r]); // nem empurrado atravessa o filtro
        });
      });
      pontos(g, "#ffffff", saida);
      var L = h / 2 * (.12 + .88 * porta);
      g.strokeStyle = "#ffffff"; g.lineWidth = 2; g.beginPath(); g.moveTo(meio, 0); g.lineTo(meio, L); g.moveTo(meio, h); g.lineTo(meio, h - L); g.stroke();
    },
    brasil: function (s, g, t) {
      var u = s.w / 46, tons = [[], [], []], sx = 32.03, sy = 34.66, raio = (t * 11) % 31;
      brasil.forEach(function (p) {
        var d = Math.hypot(p[0] - sx, p[1] - sy), e = d < 58 ? Math.max(0, 1 - Math.abs((d - raio + 46.5) % 31 - 15.5) / 4) * (1 - d / 62) : 0;
        // O sinal que sai de São Paulo empurra os pontos por onde passa.
        var pende = d * u * .04, sai = d ? e * u * .55 / d : 0;
        var o = empurrar(s, (p[0] + (p[0] - sx) * sai / u) * u + inclina.x * pende, (p[1] + (p[1] - sy) * sai / u) * u + inclina.y * pende, 90, 18);
        tons[e > .4 ? 2 : e > .12 ? 1 : 0].push([o[0], o[1], u * (.27 + e * .18)]);
      });
      pontos(g, "#3463a3", tons[0]); pontos(g, "#4685d2", tons[1]); pontos(g, "#8fc2ff", tons[2]);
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
        if (dt < 1) peso *= 1 + .16 * Math.sin(t * 1.8 - (p.d + p.m * 1.7) * .36); // os dias passam em onda
        var r = u * Math.min(.46, (.24 + p.v * .12) * peso);
        (grupos[b] = grupos[b] || []).push([Math.max(r, Math.min(s.w - r, o[0])), Math.max(r, Math.min(s.h - r, o[1])), r]);
      });
      var mistura = function (a, b, k) { return "rgb(" + a.map(function (x, i) { return Math.round(x + (b[i] - x) * k); }).join() + ")"; };
      var vazio = [190, 201, 218], meio = [137, 170, 243], cheio = [37, 99, 235];
      Object.keys(grupos).forEach(function (b) { var x = b / 8; pontos(g, x < .5 ? mistura(vazio, meio, x * 2) : mistura(meio, cheio, x * 2 - 1), grupos[b]); });
    },
    cerca: function (s, g, t, dt) {
      var w = s.w, h = s.h, S = Math.min(w, h) * .58, x0 = (w - S) / 2, y0 = (h - S) / 2, folga = 10, saida = [], dentroP = [];
      var dentro = function (a, b) { return a > x0 - folga && a < x0 + S + folga && b > y0 - folga && b < y0 + S + folga; };
      // O perímetro barra: quem cairia dentro fica encostado do lado de fora.
      var barrar = function (x, y) {
        if (!dentro(x, y)) return [x, y];
        var e = x - x0 + folga, d = x0 + S + folga - x, c = y - y0 + folga, b = y0 + S + folga - y, k = Math.min(e, d, c, b);
        return k === e ? [x0 - folga, y] : k === d ? [x0 + S + folga, y] : k === c ? [x, y0 - folga] : [x, y0 + S + folga];
      };
      fora.forEach(function (p) {
        var x = p.x * w, y = p.y * h, vx = Math.cos(p.a) * p.v, vy = Math.sin(p.a) * p.v, lugar = barrar(x, y);
        // Proporcional à velocidade de cada um: quem vai a favor acelera, quem volta demora, ninguém fica preso na borda.
        var ix = inclina.x * Math.abs(vx) * .8, iy = inclina.y * Math.abs(vy) * .8;
        x = lugar[0]; y = lugar[1];
        if (dt < 1) {
          // Quem está fora escorrega com a inclinação, bate no perímetro e não entra.
          if (dentro(x + (vx + ix) * dt, y)) { vx = -vx; ix = 0; }
          if (dentro(x, y + (vy + iy) * dt)) { vy = -vy; iy = 0; }
          x += (vx + ix) * dt; y += (vy + iy) * dt;
          if (x < 4 || x > w - 4) vx = -vx;
          if (y < 4 || y > h - 4) vy = -vy;
          x = Math.max(4, Math.min(w - 4, x)); y = Math.max(4, Math.min(h - 4, y)); p.a = Math.atan2(vy, vx);
        }
        p.x = x / w; p.y = y / h;
        // Resposta na hora: cada ponto se desloca um pouco para o lado que desceu, os mais rápidos mais.
        var q = barrar(Math.max(4, Math.min(w - 4, x + inclina.x * p.v * .5)), Math.max(4, Math.min(h - 4, y + inclina.y * p.v * .5)));
        var o = empurrar(s, q[0], q[1], 80, 22);
        o = barrar(o[0], o[1]);
        saida.push([o[0], o[1], 2.2]);
      });
      pontos(g, "#54719e", saida);
      var n = 9, u = S / (n + 1);
      for (var i = 1; i <= n; i++) for (var j = 1; j <= n; j++) dentroP.push([x0 + i * u, y0 + j * u, 3 + Math.sin(t * 1.1 + (i + j) * .5) * .9]);
      pontos(g, "#5ea7ff", dentroP);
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
    giro.x += giro.vx * dt; giro.vx *= Math.exp(-dt * (dedo && performance.now() - dedo.t > 90 ? 14 : 2.4)); // dedo parado segura o globo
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
  var globo = telas[0];
  function tocar(e) {
    var d = e.touches[0];
    if (!d || reduzido.matches) return;
    telas.forEach(function (s) { if (s.visivel) mirar(s, d); });
    if (e.type === "touchstart" || !dedo || dedo.id !== d.identifier) {
      dedo = { id: d.identifier, x: d.clientX, t: e.timeStamp, noGlobo: d.target === globo.el };
      if (e.type === "touchstart") telas.forEach(function (s) {
        if (s.el !== d.target || !s.m) return;
        s.anel = { x: s.m.x, y: s.m.y, r: 0 };
        if (dedo.noGlobo) onda();
      });
    } else {
      var andou = d.clientX - dedo.x, passou = Math.max(8, e.timeStamp - dedo.t) / 1000;
      if (dedo.noGlobo) giro.vx = Math.max(-2.5, Math.min(2.5, andou / Math.max(globo.w * .6, 420) / passou));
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
    giro.y += andou * .0012;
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
    mover.hidden = !sistema.matches;
    $("[data-mover-ligar]").hidden = escolheuMover; $("[data-mover-parar]").hidden = !escolheuMover;
    mover.parentNode.classList.toggle("parado", reduzido.matches);
    if (reduzido.matches) pedir.hidden = true;
  }
  mover.addEventListener("click", function () {
    escolheuMover = !escolheuMover;
    try { if (escolheuMover) localStorage.setItem("trustio_movimento", "sim"); else localStorage.removeItem("trustio_movimento"); } catch (e) { /* vale só nesta visita */ }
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
