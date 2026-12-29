/* assets/chat.js — área do cliente (/app/).
   Sessão via Supabase Auth; mensagens via função "chat" (streaming SSE).
   Nenhuma chave secreta aqui: a chave do modelo fica no servidor. */
(function () {
  "use strict";
  // /app/#conta abre "Minha conta" assim que a sessão carregar (o hash é limpo logo depois).
  var abrirContaAoEntrar = location.hash === "#conta";
  // Mesmo arquivo nas duas versões do site: o texto segue o idioma da página.
  var EN = /^en\b/i.test(document.documentElement.lang);
  // Pasta assets/ a partir deste arquivo (vale em /app/ e em /en/app/).
  var ASSETS = (function () { try { return new URL(".", document.currentScript.src).href; } catch (e) { return "../assets/"; } })();
  // Marcas dos modelos que o site tem em assets/modelos/ (outro nome que vier do servidor é ignorado).
  var ICONES = { flash: true, heavy: true, thunderbolt: true, escudo: true, kimi: true };
  var ICONE_POR_ID = { "trustio-flash": "flash", "trustio-heavy": "heavy", "trustio-thunderbolt": "thunderbolt", "trustio-glm": "escudo", "trustio-kimi-uncensored": "kimi", "trustio-kimi": "kimi", "trustio": "flash" };
  // Celular e tablet (toque como entrada principal).
  var TOQUE = !!(window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches);
  var T = function (pt, en) { return EN ? en : pt; };
  var LOCAL = EN ? "en-US" : "pt-BR";
  var CFG = window.TRUSTIO_AUTH;
  if (!CFG || !window.supabase) return;

  var sb = window.supabase.createClient(CFG.url, CFG.key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  CFG.sincronizarCookie(sb);

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var shell = $(".chat-shell");
  var thread = $("[data-thread]");
  var welcome = $("[data-welcome]");
  var composer = $("[data-composer]");
  var input = $("#prompt");
  var sendBtn = $("[data-send]");
  // Botão parar (■): aparece no lugar do enviar enquanto a resposta chega.
  var pararBtn = $("[data-parar]");
  var notice = $("[data-notice]");
  var paywall = $("[data-paywall]");
  var convList = $("[data-conversations]");
  var convEmpty = $("[data-conv-empty]");
  var convTitle = $("[data-conv-title]");
  var deleteBtn = $("[data-delete]");
  var baixarBtn = $("[data-baixar]");
  var gate = $("[data-gate]");
  // Sem o script da pergunta (bloqueado ou com erro), o chat segue como sempre.
  var LOJA_PERGUNTA = window.TRUSTIO_PERGUNTA || { ler: function () { return ""; }, apagar: function () {} };

  var state = { user: null, lead: null, trialDias: 0, conversationId: null, conversations: [], sending: false, threadInner: null, isAdmin: false, fechado: false, sessaoCheia: false, placeholderPadrao: "", escolhas: 0,
    // Preferências da conta (tabela preferencias_usuario) e o que vem com elas.
    pref: { estilo: "equilibrado", instrucoes: "", modelo: null, enter_envia: true, fonte: "normal", avatar_em: null },
    modelos: [], avatarUrl: null, filtro: "", imagens: null, modoImagem: false };

  // ---------------------------------------------------------------- utilidades
  // Sem cota de perguntas: assinante, ou tipo de usuário admin, colaborador ou cliente
  // (a mesma regra do reserve_chat_message no banco).
  // Plano pessoal pago na Stripe (liberação automática): "infinity" é assinatura em dia.
  function chatPago() {
    var ate = state.lead && state.lead.pago_chat_ate;
    return !!ate && (ate === "infinity" || Date.parse(ate) > Date.now());
  }
  // Teste grátis por tempo (dias a partir da primeira pergunta), nunca por número de perguntas.
  function fimDoTeste() {
    var f = state.lead && state.lead.teste_fim;
    return f ? Date.parse(f) : null;
  }
  // 01/12/2026: além dos dias, o teste tem um número máximo de perguntas (free_message_limit, 4).
  function perguntasRestantes() {
    if (!state.trialPerguntas || semCota()) return null;
    return Math.max(0, state.trialPerguntas - ((state.lead && state.lead.mensagens_usadas) || 0));
  }
  function testeEncerrado() {
    if (semCota()) return false;
    if (perguntasRestantes() === 0) return true;
    var f = fimDoTeste();
    return !!state.trialDias && f !== null && f <= Date.now();
  }
  function fmtDia(ms) { var x = new Date(ms); return x.toLocaleDateString(LOCAL, { day: "2-digit", month: "2-digit" }) + T(" às ", " at ") + x.toLocaleTimeString(LOCAL, { hour: "2-digit", minute: "2-digit" }); }
  function textoDoTeste() {
    var f = fimDoTeste(), n = state.trialDias, r = perguntasRestantes();
    if (r !== null) {
      if (testeEncerrado()) return T("Seu teste grátis terminou", "Your free trial has ended");
      return EN ? "Free trial: " + r + " of " + state.trialPerguntas + " questions left"
                : "Teste grátis: " + r + (r === 1 ? " pergunta restante" : " perguntas restantes") + " de " + state.trialPerguntas;
    }
    if (f === null) return EN ? "Free trial: " + n + " days, starting with your first question" : "Teste grátis: " + n + " dias, a partir da primeira pergunta";
    if (f <= Date.now()) return T("Seu teste grátis terminou", "Your free trial has ended");
    return T("Teste grátis até ", "Free trial until ") + fmtDia(f);
  }
  function parteUsadaDoTeste() {
    var f = fimDoTeste(), total = state.trialDias * 86400e3, r = perguntasRestantes();
    var porPerguntas = r === null ? 0 : 1 - r / state.trialPerguntas;
    if (f === null || !total) return porPerguntas;
    return Math.max(porPerguntas, Math.max(0, Math.min(1, 1 - (f - Date.now()) / total)));
  }
  function semCota() {
    var l = state.lead;
    if (!l) return false;
    if (chatPago()) return true;
    if (l.status === "assinante" || l.papel === "admin" || l.papel === "colaborador" || l.papel === "cliente") return true;
    if (l.acesso_modo === "liberado") {
      return !l.acesso_fim || Date.parse(l.acesso_fim) > Date.now();
    }
    return false;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // Respostas: assets/chat-render.js (Markdown com tabelas, LaTeX via KaTeX e gráficos 2D/3D); sem ele,
  // a renderização mínima abaixo. desenhar() pinta os gráficos depois que o HTML entra na página.
  function render(md) { return window.TrustioRender ? window.TrustioRender.html(md) : renderBasico(md); }
  function desenhar(el) { if (window.TrustioRender) window.TrustioRender.hydrate(el); destacar(el); imagensGeradas(el); }
  // Imagem gerada no chat: a resposta traz um bloco ```imagem-trustio com o caminho no bucket privado; a imagem
  // é baixada com a sessão da pessoa e mostrada por blob: URL (a CSP aceita). Cada caminho baixa uma vez só.
  var RE_CAMINHO_IMG = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.webp$/;
  var imagensBaixadas = {};
  function imagensGeradas(el) {
    if (!el || !el.querySelectorAll) return;
    Array.prototype.forEach.call(el.querySelectorAll("pre > code.lang-imagem-trustio"), function (code) {
      var pre = code.parentNode, caminho = code.textContent.trim();
      if (!RE_CAMINHO_IMG.test(caminho)) return;
      var fig = document.createElement("figure"); fig.className = "msg-imagem is-carregando";
      var img = document.createElement("img"); img.alt = T("Imagem gerada pela Trustio", "Image generated by Trustio"); img.decoding = "async";
      var leg = document.createElement("figcaption");
      var baixar = document.createElement("a"); baixar.className = "msg-imagem-baixar"; baixar.hidden = true;
      baixar.download = "trustio-imagem.webp"; baixar.textContent = T("Baixar imagem", "Download image");
      leg.appendChild(baixar); fig.appendChild(img); fig.appendChild(leg);
      pre.parentNode.replaceChild(fig, pre);
      var pronta = imagensBaixadas[caminho] || (imagensBaixadas[caminho] = sb.storage.from("imagens-geradas").download(caminho).then(function (r) {
        if (r.error || !r.data) throw r.error || new Error("sem_imagem");
        return URL.createObjectURL(r.data);
      }));
      pronta.then(function (url) {
        img.src = url; baixar.href = url; baixar.hidden = false; fig.classList.remove("is-carregando");
      }, function () {
        delete imagensBaixadas[caminho];
        fig.classList.remove("is-carregando"); fig.classList.add("is-erro");
        leg.textContent = T("Não foi possível carregar a imagem.", "Couldn't load the image.");
      });
    });
  }
  // Parágrafo que abre com "**Resultado:**" (ou Resposta, Conclusão…) vira um cartão de destaque.
  var RE_DESTAQUE = /^(resultado|resposta|conclus[ãa]o|resumo|result|answer|conclusion|summary|bottom line)( final)?\s*:?$/i;
  function destacar(el) {
    if (!el || !el.querySelectorAll) return;
    el.querySelectorAll(":scope > p").forEach(function (p) {
      var f = p.firstElementChild;
      if (f && f.tagName === "STRONG" && p.firstChild === f && RE_DESTAQUE.test(f.textContent.trim())) p.classList.add("msg-destaque");
    });
  }

  // Renderização mínima e segura de Markdown (blocos de código, inline, negrito, listas, títulos).
  function renderBasico(md) {
    var out = [], parts = String(md).split(/```/);
    for (var i = 0; i < parts.length; i++) {
      if (i % 2 === 1) {
        var code = parts[i].replace(/^[a-z0-9_-]*\n/i, "");
        out.push("<pre><code>" + esc(code.replace(/\n$/, "")) + "</code></pre>");
        continue;
      }
      var blocks = parts[i].split(/\n{2,}/);
      blocks.forEach(function (b) {
        b = b.trim(); if (!b) return;
        var lines = b.split("\n");
        if (lines.every(function (l) { return /^\s*[-*•]\s+/.test(l); })) {
          out.push("<ul>" + lines.map(function (l) { return "<li>" + inline(l.replace(/^\s*[-*•]\s+/, "")) + "</li>"; }).join("") + "</ul>"); return;
        }
        if (lines.every(function (l) { return /^\s*\d+[.)]\s+/.test(l); })) {
          out.push("<ol>" + lines.map(function (l) { return "<li>" + inline(l.replace(/^\s*\d+[.)]\s+/, "")) + "</li>"; }).join("") + "</ol>"); return;
        }
        if (/^#{1,3}\s+/.test(b)) { out.push("<h3>" + inline(b.replace(/^#{1,3}\s+/, "")) + "</h3>"); return; }
        out.push("<p>" + lines.map(inline).join("<br>") + "</p>");
      });
    }
    return out.join("");
  }
  function inline(t) {
    return esc(t)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  }

  function showNotice(html) { notice.innerHTML = html; notice.hidden = !html; }
  // Fila do servidor: pagantes são atendidos antes de quem está no teste grátis.
  // auth-config.js chama o caminho de plansPath (planosUrl não existe lá: o link saía "undefined").
  function linkPlanos() { return " <a href=\"" + esc(CFG.plansPath + "#pessoal") + "\">" + T("Ver planos", "See plans") + "</a>"; }
  var DICA_FILA_MS = 12000;
  function initials(name, email) {
    var base = (name || email || "?").trim();
    var p = base.split(/\s+/);
    return (p.length > 1 ? p[0][0] + p[p.length - 1][0] : base.slice(0, 2)).toUpperCase();
  }
  function gateShow(title, text, opts) {
    gate.hidden = false;
    $("[data-gate-title]").textContent = title;
    $("[data-gate-text]").textContent = text;
    $("[data-recovery-form]").hidden = !(opts && opts.recovery);
    $("[data-gate-actions]").hidden = !(opts && opts.actions);
  }
  function gateHide() { gate.hidden = true; }

  // ---------------------------------------------------------------- sessão
  var recoveryMode = /[?&]recovery=1/.test(location.search) || /type=recovery/.test(location.hash);

  sb.auth.onAuthStateChange(function (event, session) {
    if (event === "PASSWORD_RECOVERY") { recoveryMode = true; showRecovery(); }
    if (event === "SIGNED_OUT") { location.replace(CFG.loginPath); }
  });

  function showRecovery() {
    gateShow(T("Defina uma nova senha", "Set a new password"), T("Depois disso você entra direto no seu portal.", "After that, you go straight into your portal."), { recovery: true });
    var form = $("[data-recovery-form]");
    form.onsubmit = function (e) {
      e.preventDefault();
      var pwd = $("#nova-senha").value;
      if (pwd.length < 8) return;
      form.querySelector("button").disabled = true;
      sb.auth.updateUser({ password: pwd }).then(function (r) {
        if (r.error) throw r.error;
        recoveryMode = false;
        history.replaceState(null, "", location.pathname);
        boot();
      }).catch(function () { form.querySelector("button").disabled = false; $("[data-gate-text]").textContent = T("Não foi possível salvar. Tente novamente.", "We couldn't save that. Try again."); });
    };
  }

  function boot() {
    state.placeholderPadrao = input.getAttribute("placeholder") || "";
    gateShow(T("Entrando…", "Signing in…"), T("Um instante.", "One moment."));
    sb.auth.getSession().then(function (r) {
      var session = r.data && r.data.session;
      if (!session) {
        // Pode ser o retorno do link de e-mail: o supabase-js processa o hash de forma assíncrona.
        return new Promise(function (resolve) { setTimeout(resolve, 600); }).then(function () { return sb.auth.getSession(); }).then(function (r2) {
          var s2 = r2.data && r2.data.session;
          if (!s2) {
            // Volta para o chat depois do login (?next=, aceito pelo conta.js só para caminhos do site).
            var entrar = $("[data-gate-entrar]");
            if (entrar) entrar.href = CFG.loginPath + "?next=" + encodeURIComponent(CFG.appPath);
            gateShow(T("Você não está conectado.", "You're not signed in."), T("Entre para ver suas conversas, ou crie uma conta grátis em um minuto.", "Sign in to see your conversations, or create a free account in a minute."), { actions: true });
            return null;
          }
          return s2;
        });
      }
      return session;
    }).then(function (session) {
      if (!session) return;
      if (recoveryMode) { showRecovery(); return; }
      state.user = session.user;
      if (location.hash) history.replaceState(null, "", location.pathname);
      return Promise.all([loadLead(), loadLimit(), loadConversations(), loadAdmin(), loadPrefs()]).then(function () {
        gateHide();
        shell.dataset.state = "ready";
        renderMe();
        renderOnboard(!(state.lead && state.lead.onboarding_seen_at));
        var trouxePergunta = receberPergunta();
        if (!trouxePergunta) restaurarSessao();
        if (abrirContaAoEntrar) { abrirContaAoEntrar = false; abrirConta(); }
        // Primeiro acesso (sem conversa e sem ter visto o guia): os primeiros passos abrem sozinhos.
        // Quem chega com uma pergunta da página inicial vai direto a ela; o guia fica em "Instruções".
        else if (!trouxePergunta && !guiaJaVisto() && !state.conversations.length) abrirGuia();
        if (!state.user.email_confirmed_at) {
          showNotice(T("Seu e-mail ainda não foi confirmado. Abra o link que enviamos para começar a conversar. ", "Your email isn't confirmed yet. Open the link we sent to start chatting. ") + "<button type=\"button\" data-resend-confirm>" + T("Reenviar link", "Resend link") + "</button>");
        } else {
          if (trouxePergunta) showNotice(T("Sua pergunta da página inicial está na caixa. Confira e envie.", "Your question from the home page is in the box. Check it and send."));
          // Sem chave do provedor o chat não responde a ninguém. Melhor dizer agora
          // do que deixar a pessoa escrever uma pergunta para receber um erro depois.
          verificarAbertura(session.access_token);
        }
        if (!TOQUE) input.focus();
      });
    }).catch(function (err) {
      console.error(err);
      gateShow(T("Algo deu errado", "Something went wrong"), T("Recarregue a página ou entre novamente.", "Reload the page or sign in again."), { actions: true });
    });
  }

  // Pergunta digitada na página inicial (assets/pergunta.js): entra como rascunho, nunca como envio.
  // A cópia guardada só some quando a função aceita o envio, a caixa é esvaziada ou a pessoa sai da conta.
  function receberPergunta() {
    var texto = LOJA_PERGUNTA.ler();
    // Caixa bloqueada (teste encerrado): a pergunta continua guardada até valer de novo.
    if (!texto || input.disabled || input.value.trim()) return false;
    input.value = texto;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.addEventListener("input", function () { if (!input.value.trim()) LOJA_PERGUNTA.apagar(); });
    return true;
  }

  // Pergunta à função se esta conta já pode conversar. Nenhum segredo volta daqui.
  function verificarAbertura(token) {
    fetch(CFG.chatEndpoint, { method: "GET", headers: { "Authorization": "Bearer " + token, "apikey": CFG.key } })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (d) {
        if (d && Array.isArray(d.modelos)) {
          state.modelos = d.modelos;
          var kimi = d.modelos.filter(function (m) { return m.id === "trustio-kimi"; })[0];
          state.kimiCompraUrl = (kimi && kimi.compra_url) || "";
          renderModeloBar();
        }
        if (d && d.imagens) { state.imagens = d.imagens; renderModoImagem(); }
        if (!d || d.chat_aberto) { fechar(false); return; }
        fechar(true, d);
      })
      // Sem resposta agora não presumimos nada: o servidor recusa o envio se ainda estiver fechado.
      .catch(function () { /* o envio mostra o motivo certo depois */ });
  }

  // Estado, não um disable pontual: enquanto state.fechado for verdadeiro nada envia,
  // nem pelo formulário, nem pelo Enter, nem pelos botões de sugestão.
  function fechar(fechado, d) {
    state.fechado = !!fechado;
    if (!state.fechado) {
      input.placeholder = state.placeholderPadrao || input.placeholder;
      if (!testeEncerrado()) { input.disabled = false; sendBtn.disabled = false; }
      return;
    }
    d = d || {};
    input.disabled = true; sendBtn.disabled = true;
    if (d.motivo === "acesso_revogado") {
      input.placeholder = T("Acesso ao chat indisponível para esta conta", "Chat access unavailable for this account");
      showNotice(T("<b>Esta conta está sem acesso ao chat.</b> O acesso pode ter sido revogado, bloqueado ou estar fora do período autorizado. Fale com a equipe pelo contato@trustio.com.br.", "<b>This account cannot access chat.</b> Access may have been revoked, blocked, or outside its authorized dates. Contact contato@trustio.com.br."));
      return;
    }
    // Os dois caminhos que chegam aqui não gastam o teste: o GET de abertura não envia nada, e a
    // função recusa com chat_ainda_fechado / modelo_nao_configurado antes de reservar a cota.
    input.placeholder = T("O chat está fora do ar por alguns minutos.", "The chat is down for a few minutes.");
    showNotice(T("<b>O chat está fora do ar por alguns minutos.</b> Sua conta e seu teste grátis continuam preservados. Tente de novo em instantes. Se continuar, fale com a equipe pelo contato@trustio.com.br.", "<b>The chat is down for a few minutes.</b> Your account and free trial are preserved. Try again in a moment. If it keeps happening, contact our team at contato@trustio.com.br."));
  }

  // Baixar e apagar ficam no menu ⋯ do cabeçalho, que só aparece com uma conversa aberta.
  var topMais = $("[data-top-mais]"), topMaisBtn = $("[data-top-mais-btn]"), topMenu = $("[data-top-menu]");
  function botoesDaConversa(visiveis) { if (!visiveis) fecharMenuTopo(); topMais.hidden = !visiveis; }
  function fecharMenuTopo() { topMenu.hidden = true; topMaisBtn.setAttribute("aria-expanded", "false"); }
  topMaisBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    var abrir = topMenu.hidden;
    topMenu.hidden = !abrir; topMaisBtn.setAttribute("aria-expanded", String(abrir));
    if (abrir) topMenu.querySelector("button").focus();
  });
  topMenu.addEventListener("click", fecharMenuTopo);
  // Teclado no menu: setas, Home e End andam entre os itens (o foco dá a volta nas pontas).
  topMenu.addEventListener("keydown", function (e) {
    var itens = Array.prototype.slice.call(topMenu.querySelectorAll("[role=menuitem]"));
    var i = itens.indexOf(document.activeElement), n = itens.length, alvo = -1;
    if (e.key === "ArrowDown") alvo = (i + 1) % n;
    else if (e.key === "ArrowUp") alvo = (i - 1 + n) % n;
    else if (e.key === "Home") alvo = 0;
    else if (e.key === "End") alvo = n - 1;
    else if (e.key === "Tab") { fecharMenuTopo(); return; }
    if (alvo < 0) return;
    e.preventDefault(); itens[alvo].focus();
  });
  document.addEventListener("click", function (e) { if (!topMenu.hidden && !e.target.closest("[data-top-mais]")) fecharMenuTopo(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !topMenu.hidden) { fecharMenuTopo(); topMaisBtn.focus(); } });

  function loadLead() {
    return sb.from("crm_leads").select("nome,email,telefone,tipo,status,papel,plano,pago_chat_ate,pago_agentio_ate,pago_plano,acesso_modo,acesso_fim,mensagens_usadas,teste_fim,onboarding_seen_at,whatsapp_numero,whatsapp_trial_status,whatsapp_trial_requested_at,whatsapp_trial_started_at,whatsapp_trial_ends_at").eq("user_id", state.user.id).maybeSingle()
      .then(function (r) { state.lead = r.data || null; renderModeloBar(); });   // cadeado dos modelos de assinante
  }
  function loadLimit() {
    return Promise.all([
      sb.rpc("free_trial_days").then(function (r) { state.trialDias = r.error ? 3 : Number(r.data) || 0; }).catch(function () { state.trialDias = 3; }),
      sb.rpc("free_message_limit").then(function (r) { state.trialPerguntas = r.error ? 4 : Number(r.data) || 0; }).catch(function () { state.trialPerguntas = 4; }),
    ]);
  }
  function loadAdmin() {
    return sb.from("admins").select("user_id").eq("user_id", state.user.id).maybeSingle()
      .then(function (r) { state.isAdmin = !!(r.data); $("[data-admin-link]").hidden = !state.isAdmin; });
  }

  function renderMe() {
    if (window.TrustioVoz) window.TrustioVoz.atualizarPlano();
    var meta = state.user.user_metadata || {};
    var name = (state.lead && state.lead.nome) || meta.nome || state.user.email;
    $("[data-me-name]").textContent = name;
    // Saudação da tela inicial: "Boa noite, José" (primeiro nome; com e-mail, a parte antes do @).
    var ola = $("[data-welcome-ola]");
    if (ola) {
      var hora = new Date().getHours();
      var primeiro = String(name || "").trim().split(/[\s@]+/)[0];
      var saud = hora >= 5 && hora < 12 ? T("Bom dia", "Good morning") : hora >= 12 && hora < 18 ? T("Boa tarde", "Good afternoon") : T("Boa noite", "Good evening");
      ola.textContent = primeiro ? saud + ", " + primeiro.charAt(0).toUpperCase() + primeiro.slice(1) : saud;
      ola.hidden = false;
    }
    pintarAvatar($("[data-me-av]"), name);
    var status = state.lead ? state.lead.status : "novo";
    var plan = state.lead && state.lead.plano;
    var papelNome = ({ admin: "Admin", colaborador: T("Colaborador", "Team member"), cliente: T("Cliente", "Customer") })[state.lead && state.lead.papel] || T("Acesso liberado", "Access granted");
    var label = chatPago() && status !== "assinante" ? T("Plano ativo", "Plan active") + (state.lead.pago_plano ? " · " + state.lead.pago_plano : "") : semCota() && status !== "assinante" ? papelNome + (plan ? " · " + plan : "") : status === "assinante" ? (T("Assinante", "Subscriber") + (plan ? " · " + plan : "")) : testeEncerrado() ? T("Teste encerrado", "Trial ended") : T("Teste grátis", "Free trial");
    $("[data-me-plan]").textContent = label;
    renderQuota();
    renderOnboardQuota();
  }

  function renderQuota() {
    var q = $("[data-quota]");
    if (semCota() || (!state.trialDias && !state.trialPerguntas)) { q.hidden = true; paywall.hidden = true; return; }
    q.hidden = false;
    $("[data-quota-bar]").style.width = Math.round(parteUsadaDoTeste() * 100) + "%";
    $("[data-quota-text]").textContent = textoDoTeste();
    var locked = testeEncerrado();
    paywall.hidden = !locked;
    input.disabled = locked; sendBtn.disabled = locked;
  }

  // ---------------------------------------------------------------- widgets de boas-vindas
  function fmtDate(d) { var x = new Date(d); return x.toLocaleDateString(LOCAL) + T(" às ", " at ") + x.toLocaleTimeString(LOCAL, { hour: "2-digit", minute: "2-digit" }); }
  function fmtPhone(n) {
    var d = String(n || "").replace(/\D/g, "");
    if (d.length === 13 && d.indexOf("55") === 0) d = d.slice(2);
    if (d.length === 11) return "(" + d.slice(0, 2) + ") " + d.slice(2, 3) + " " + d.slice(3, 7) + "-" + d.slice(7);
    if (d.length === 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return n || "";
  }

  function renderOnboard(first) {
    var ob = $("[data-onboard]");
    if (!ob) return;
    welcome.dataset.mode = first ? "first" : "returning";
    ob.hidden = false;
    renderOnboardQuota();
  }

  function renderOnboardQuota() {
    var limitEl = $("[data-ob-limit]"), bar = $("[data-ob-bar]"), txt = $("[data-ob-quota]");
    if (!limitEl) return;
    if (semCota() || (!state.trialDias && !state.trialPerguntas)) {
      var titulo = $("[data-ob-titulo]");
      if (titulo) titulo.textContent = T("Uso justo", "Fair use");
      bar.style.width = "100%";
      txt.textContent = semCota() ? T("Plano ativo: uso justo, sem contar perguntas.", "Plan active: fair use, no question count.") : T("Sem limite de dias neste ambiente.", "No day limit in this environment.");
      return;
    }
    limitEl.textContent = state.trialPerguntas || state.trialDias;
    var tituloOb = $("[data-ob-titulo]");
    if (tituloOb && state.trialPerguntas) tituloOb.innerHTML = "<span data-ob-limit>" + state.trialPerguntas + "</span>" + T(" perguntas grátis", " free questions");
    bar.style.width = Math.round(parteUsadaDoTeste() * 100) + "%";
    txt.textContent = state.trialPerguntas && !testeEncerrado() ? textoDoTeste() + T(". Só texto, respostas curtas.", ". Text only, short answers.")
      : fimDoTeste() === null ? T("Os dias começam a contar na sua primeira pergunta. Pergunte à vontade.", "The days start with your first question. Ask as much as you like.")
      : testeEncerrado() ? T("Seu teste terminou. Escolha um plano para continuar.", "Your trial has ended. Choose a plan to continue.")
      : textoDoTeste() + T(". Pergunte à vontade.", ". Ask as much as you like.");
  }




  // Guia visto: no cadastro (crm_leads) e, de reserva, neste navegador (conta sem linha no CRM
  // ou gravação que falhou não podem reabrir o guia a cada visita).
  var CHAVE_GUIA = "trustio-guia-visto";
  function guiaJaVisto() {
    if (state.lead && state.lead.onboarding_seen_at) return true;
    try { return localStorage.getItem(CHAVE_GUIA) === (state.user && state.user.id); } catch (e) { return false; }
  }
  function marcarGuiaVisto() {
    try { if (state.user) localStorage.setItem(CHAVE_GUIA, state.user.id); } catch (e) { /* sem storage */ }
    if (state.lead && !state.lead.onboarding_seen_at) {
      state.lead.onboarding_seen_at = new Date().toISOString();
      sb.rpc("mark_onboarding_seen").then(function () {}, function () {});
    }
  }

  var obStart = $("[data-ob-start]");
  if (obStart) obStart.addEventListener("click", function () {
    welcome.dataset.mode = "returning";
    marcarGuiaVisto();
    input.focus();
  });

  // ---------------------------------------------------------------- guia de primeiros passos
  // Abre sozinho no primeiro acesso e pelo botão "Instruções". Nenhum passo envia pergunta:
  // os começos da última etapa só deixam um rascunho na caixa, então o teste grátis (que conta
  // a partir da primeira pergunta enviada) não começa por causa do guia.
  var guia = $("[data-guia]"), guiaPasso = 1;
  var guiaEtapas = guia ? Array.prototype.slice.call(guia.querySelectorAll("[data-guia-etapa]")) : [];
  var GUIA_COMECOS = {
    duvida: T("Explique de forma simples, com um exemplo do dia a dia: ", "Explain it simply, with an everyday example: "),
    texto: T("Revise o texto abaixo: corrija os erros, deixe mais claro e mantenha o meu tom.\n\n", "Review the text below: fix the mistakes, make it clearer and keep my tone.\n\n"),
    documento: T("Vou anexar um documento. Resuma os pontos principais e aponte os riscos para mim.", "I'm attaching a document. Summarize the main points and flag the risks for me.")
  };
  function guiaMostrar(n, focar) {
    guiaPasso = Math.max(1, Math.min(guiaEtapas.length, n));
    guiaEtapas.forEach(function (e, i) { e.hidden = i + 1 !== guiaPasso; });
    var ultima = guiaPasso === guiaEtapas.length;
    $("[data-guia-contador]").textContent = T("Passo ", "Step ") + guiaPasso + T(" de ", " of ") + guiaEtapas.length;
    Array.prototype.forEach.call($("[data-guia-pontos]").children, function (p, i) { p.classList.toggle("is-on", i < guiaPasso); });
    $("[data-guia-voltar]").hidden = guiaPasso === 1;
    $("[data-guia-pular]").hidden = ultima;
    $("[data-guia-avancar]").textContent = ultima ? T("Escrever minha pergunta", "Write my question") : T("Continuar", "Continue");
    guia.scrollTop = 0;
    if (focar) { var h = guiaEtapas[guiaPasso - 1].querySelector("h2"); if (h) h.focus(); }
  }
  function preencherGuia() {
    var primeiro = String(nomeAtual() || "").trim().split(/[\s@]+/)[0];
    if (primeiro && primeiro.indexOf(".") < 0) primeiro = primeiro.charAt(0).toUpperCase() + primeiro.slice(1); else primeiro = "";
    $("[data-guia-ola]").textContent = primeiro ? T("Olá, " + primeiro + ". Este é o seu chat privado.", "Hi, " + primeiro + ". This is your private chat.")
      : T("Este é o seu chat privado.", "This is your private chat.");
    var semRelogio = semCota() || !state.trialDias, naoComecou = !semRelogio && fimDoTeste() === null;
    $("[data-guia-teste]").textContent = semCota() ? T("Plano ativo: uso justo, sem contar perguntas.", "Plan active: fair use, no question count.")
      : testeEncerrado() ? T("Seu teste grátis terminou. Escolha um plano para continuar conversando.", "Your free trial has ended. Choose a plan to keep chatting.")
      : !state.trialDias && !state.trialPerguntas ? T("Sem limite de dias neste ambiente.", "No day limit in this environment.")
      : state.trialPerguntas ? (EN ? "Your free trial: " + state.trialPerguntas + " questions, text only, with short answers. Then choose a plan to keep chatting."
                                   : "Seu teste grátis: " + state.trialPerguntas + " perguntas, só texto e com respostas curtas. Depois, escolha um plano para continuar.")
      : naoComecou ? (EN ? "Your free trial: " + state.trialDias + " days. The clock only starts when you send your first question."
                         : "Seu teste grátis: " + state.trialDias + " dias. O relógio só começa quando você envia a primeira pergunta.")
      : textoDoTeste() + ".";
    $("[data-guia-relogio]").hidden = !naoComecou || !!state.trialPerguntas;
    guia.querySelectorAll("input[name=guia-estilo]").forEach(function (r) { r.checked = r.value === (state.pref.estilo || "equilibrado"); });
    $("[data-guia-status]").textContent = "";
  }
  function fecharGuia() { marcarGuiaVisto(); guia.close(); }
  function abrirGuia() {
    if (!guia || guia.open || !state.user) return;
    preencherGuia();
    guiaMostrar(1);
    closeSide();
    guia.showModal();
    var h = guiaEtapas[0].querySelector("h2"); if (h) h.focus();
  }
  if (guia) {
    $("[data-guia-avancar]").addEventListener("click", function () { if (guiaPasso === guiaEtapas.length) fecharGuia(); else guiaMostrar(guiaPasso + 1, true); });
    $("[data-guia-voltar]").addEventListener("click", function () { guiaMostrar(guiaPasso - 1, true); });
    $("[data-guia-pular]").addEventListener("click", fecharGuia);
    $("[data-guia-fechar]").addEventListener("click", fecharGuia);
    guia.addEventListener("click", function (e) { if (e.target === guia) fecharGuia(); });
    // Setas andam entre os passos, menos dentro das opções de estilo (lá as setas trocam a opção).
    guia.addEventListener("keydown", function (e) {
      if (e.target && e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight" && guiaPasso < guiaEtapas.length) { e.preventDefault(); guiaMostrar(guiaPasso + 1, true); }
      else if (e.key === "ArrowLeft" && guiaPasso > 1) { e.preventDefault(); guiaMostrar(guiaPasso - 1, true); }
    });
    // Estilo das respostas: grava na hora (a mesma preferência de Minha conta › Preferências).
    var filaEstilo = Promise.resolve();
    guia.querySelectorAll("input[name=guia-estilo]").forEach(function (r) {
      r.addEventListener("change", function () {
        if (!r.checked) return;
        var st = $("[data-guia-status]"), valor = r.value;
        st.textContent = T("Salvando…", "Saving…");
        filaEstilo = filaEstilo.then(function () { return salvarPrefs({ estilo: valor }); }).then(function () {
          st.textContent = T("Estilo salvo.", "Style saved.");
        }).catch(function () { st.textContent = T("Não foi possível salvar agora. Você pode escolher depois em Minha conta.", "We couldn't save right now. You can choose later in My account."); });
      });
    });
    // Começos: rascunho na caixa, nunca um envio.
    guia.querySelectorAll("[data-guia-exemplo]").forEach(function (b) {
      b.addEventListener("click", function () {
        var texto = GUIA_COMECOS[b.dataset.guiaExemplo] || "";
        fecharGuia();
        if (input.disabled) return;
        if (texto && !input.value.trim()) { input.value = texto; input.dispatchEvent(new Event("input", { bubbles: true })); }
        input.focus();
        try { input.setSelectionRange(input.value.length, input.value.length); } catch (err) { /* alguns navegadores não deixam */ }
      });
    });
    guia.addEventListener("cancel", marcarGuiaVisto);
    // Fechar por qualquer caminho (botão, Esc, fundo, começo escolhido) conta como visto.
    guia.addEventListener("close", function () {
      marcarGuiaVisto();
      welcome.dataset.mode = "returning";
      if (!TOQUE && !input.disabled) input.focus();
    });
  }

  // "Instruções" na barra lateral: abre o guia por cima do que estiver na tela (a conversa aberta fica).
  var obOpen = $("[data-ob-open]");
  if (obOpen) obOpen.addEventListener("click", abrirGuia);

  // ---------------------------------------------------------------- conversas
  // Sessão da aba: ao recarregar, a conversa continua se começou há menos de 2 horas;
  // depois disso, a aba começa uma sessão nova. Uma aba nova sempre começa do zero
  // (sessionStorage não passa de uma aba para outra).
  var CHAVE_SESSAO = "trustio-conversa-da-aba", JANELA_SESSAO_MS = 2 * 60 * 60 * 1000;
  function lembrarConversa(id) { try { if (id) sessionStorage.setItem(CHAVE_SESSAO, id); else sessionStorage.removeItem(CHAVE_SESSAO); } catch (e) { /* sem storage */ } }
  function restaurarSessao() {
    var id = null;
    try { id = sessionStorage.getItem(CHAVE_SESSAO); } catch (e) { return; }
    if (!id) return;
    // Se a pessoa abrir ou começar outra conversa enquanto a busca corre, a escolha dela vale.
    var escolha = state.escolhas;
    // Busca a conversa guardada direto, e não na lista lateral (que traz só as 100 mais recentes).
    sb.from("conversations").select("id,title,created_at").eq("id", id).maybeSingle().then(function (r) {
      if (state.escolhas !== escolha || state.conversationId || state.sending) return;
      var c = r.data, inicio = c && Date.parse(c.created_at);
      if (!(inicio && Date.now() - inicio < JANELA_SESSAO_MS)) { lembrarConversa(null); return; }
      if (!state.conversations.some(function (x) { return x.id === id; })) state.conversations.unshift(c);
      openConversation(id);
    });
  }

  function loadConversations() {
    return sb.from("conversations").select("id,title,created_at,updated_at").eq("user_id", state.user.id).order("updated_at", { ascending: false }).limit(100)
      .then(function (r) {
        conversasLidasEm = Date.now();
        // Erro de rede não apaga a lista que já está na tela.
        if (r.error) { if (!state.conversations.length) renderConversations(); return; }
        var lista = r.data || [];
        // A conversa aberta continua na lista mesmo fora das 100 mais recentes (ou ainda provisória).
        var aberta = state.conversationId && state.conversations.filter(function (c) { return c.id === state.conversationId; })[0];
        if (aberta && (aberta.provisoria || lista.length >= 100) && !lista.some(function (c) { return c.id === aberta.id; })) lista.unshift(aberta);
        state.conversations = lista;
        renderConversations();
      });
  }

  function renderConversations() {
    // A lista vai ser refeita: um menu ⋯ aberto apontaria para uma linha que deixa de existir.
    fecharMenuConversa();
    convList.querySelectorAll(".conv-row").forEach(function (n) { n.remove(); });
    var busca = $("[data-conv-busca]");
    busca.hidden = state.conversations.length < 2;
    var termo = normalizar(state.filtro);
    var visiveis = state.conversations.filter(function (c) { return !termo || normalizar(c.title || "").indexOf(termo) >= 0; });
    convEmpty.hidden = visiveis.length > 0;
    convEmpty.textContent = state.conversations.length ? T("Nenhuma conversa com esse termo.", "No conversation matches that.") : T("Nenhuma conversa ainda.", "No conversations yet.");
    visiveis.forEach(function (c) {
      var row = document.createElement("div");
      row.className = "conv-row"; row.dataset.id = c.id;
      var b = document.createElement("button");
      b.type = "button"; b.className = "conv-item"; b.textContent = c.title || T("Conversa", "Conversation");
      if (c.id === state.conversationId) b.setAttribute("aria-current", "true");
      b.addEventListener("click", function () { openConversation(c.id); closeSide(); });
      var mais = document.createElement("button");
      mais.type = "button"; mais.className = "conv-mais"; mais.textContent = "⋯";
      mais.setAttribute("aria-label", T("Opções da conversa: ", "Conversation options: ") + (c.title || ""));
      mais.setAttribute("aria-haspopup", "menu"); mais.setAttribute("aria-expanded", "false");
      mais.addEventListener("click", function (e) { e.stopPropagation(); abrirMenuConversa(row, c, mais); });
      row.appendChild(b); row.appendChild(mais);
      convList.appendChild(row);
    });
  }
  function normalizar(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim(); }

  // Menu ⋯ de cada conversa: renomear, baixar, apagar.
  var menuAberto = null;
  function fecharMenuConversa() {
    if (!menuAberto) return;
    menuAberto.menu.remove();
    menuAberto.botao.setAttribute("aria-expanded", "false");
    menuAberto = null;
  }
  function abrirMenuConversa(row, c, botao) {
    var eraEste = menuAberto && menuAberto.botao === botao;
    fecharMenuConversa();
    if (eraEste) return;
    var menu = document.createElement("div");
    menu.className = "conv-menu"; menu.setAttribute("role", "menu");
    [["renomear", T("Renomear", "Rename")], ["baixar", T("Baixar (.md)", "Download (.md)")], ["apagar", T("Apagar", "Delete")]].forEach(function (op) {
      var item = document.createElement("button");
      item.type = "button"; item.setAttribute("role", "menuitem"); item.dataset.op = op[0]; item.textContent = op[1];
      if (op[0] === "apagar") item.className = "is-perigo";
      item.addEventListener("click", function () {
        fecharMenuConversa();
        if (op[0] === "renomear") renomearConversa(row, c);
        else if (op[0] === "baixar") baixarConversas([c]);
        else apagarConversa(c.id);
      });
      menu.appendChild(item);
    });
    // No body, com posição fixa: dentro da lista (que rola) o menu seria cortado perto do fim.
    document.body.appendChild(menu);
    var r = botao.getBoundingClientRect(), h = menu.offsetHeight;
    menu.style.left = Math.max(8, r.right - menu.offsetWidth) + "px";
    menu.style.top = (r.bottom + 4 + h > window.innerHeight - 8 ? Math.max(8, r.top - 4 - h) : r.bottom + 4) + "px";
    botao.setAttribute("aria-expanded", "true");
    menuAberto = { menu: menu, botao: botao };
    menu.querySelector("button").focus();
  }
  document.addEventListener("click", function (e) { if (menuAberto && !e.target.closest(".conv-menu")) fecharMenuConversa(); });
  convList.addEventListener("scroll", fecharMenuConversa);
  window.addEventListener("resize", fecharMenuConversa);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menuAberto) { var b = menuAberto.botao; fecharMenuConversa(); b.focus(); } });

  function renomearConversa(row, c) {
    var campo = document.createElement("input");
    campo.className = "conv-renomear"; campo.value = c.title || ""; campo.maxLength = 80;
    campo.setAttribute("aria-label", T("Novo nome da conversa", "New conversation name"));
    row.classList.add("is-editando");
    row.insertBefore(campo, row.firstChild);
    campo.focus(); campo.select();
    var feito = false;
    function concluir(salvar) {
      if (feito) return; feito = true;
      var titulo = campo.value.trim().slice(0, 80);
      row.classList.remove("is-editando"); campo.remove();
      if (!salvar || !titulo || titulo === c.title) return;
      var antigo = c.title;
      c.title = titulo; renderConversations();
      if (c.id === state.conversationId) convTitle.textContent = titulo;
      sb.from("conversations").update({ title: titulo }).eq("id", c.id).then(function (r) {
        if (!r.error) return;
        c.title = antigo; renderConversations();
        if (c.id === state.conversationId) convTitle.textContent = antigo;
        showNotice(T("Não foi possível renomear agora. Tente de novo.", "We couldn't rename it right now. Try again."));
      });
    }
    campo.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); concluir(true); }
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); concluir(false); }
    });
    campo.addEventListener("blur", function () { concluir(true); });
  }

  function apagarConversa(id) {
    if (state.sending) return;
    if (!confirm(T("Apagar esta conversa? Isso não pode ser desfeito.", "Delete this conversation? This can't be undone."))) return;
    sb.from("conversations").delete().eq("id", id).then(function (r) {
      if (r.error) { showNotice(T("Não foi possível apagar agora. Tente de novo.", "We couldn't delete it right now. Try again.")); return; }
      state.conversations = state.conversations.filter(function (c) { return c.id !== id; });
      if (state.conversationId === id) resetThread(); else renderConversations();
    });
  }

  function ensureThreadInner() {
    if (!state.threadInner) {
      welcome.hidden = true;
      state.threadInner = document.createElement("div");
      state.threadInner.className = "thread-inner";
      thread.appendChild(state.threadInner);
    }
    return state.threadInner;
  }

  // Trocar de conversa (ou começar outra) sai da sessão que encheu o contexto.
  function sairDaSessaoCheia() {
    if (!state.sessaoCheia) return;
    state.sessaoCheia = false;
    showNotice("");
    if (!state.fechado && !testeEncerrado()) { input.disabled = false; sendBtn.disabled = false; }
  }

  function resetThread() {
    state.escolhas++;
    sairDaSessaoCheia();
    if (state.threadInner) { state.threadInner.remove(); state.threadInner = null; }
    welcome.hidden = false;
    state.conversationId = null;
    lembrarConversa(null);
    convTitle.textContent = T("Nova conversa", "New conversation");
    botoesDaConversa(false);
    skillCarregando = null;
    definirSkill("");
    renderConversations();
  }

  // Skill ativa (assets/chat-skills.js). null = o script de skills não carregou: não manda o campo,
  // e a função mantém a skill que a conversa já tinha.
  // Enquanto a skill salva da conversa carrega, também não manda (senão "" apagaria a skill dela).
  var skillCarregando = null;
  function skillAtual() { return window.trustioSkills && !skillCarregando ? window.trustioSkills.atual() : null; }
  function definirSkill(id) { if (window.trustioSkills) window.trustioSkills.definir(id); }

  function openConversation(id) {
    if (state.sending) return;
    state.escolhas++;
    sairDaSessaoCheia();
    state.conversationId = id;
    lembrarConversa(id);
    var c = state.conversations.filter(function (x) { return x.id === id; })[0];
    convTitle.textContent = c ? c.title : "Conversa";
    botoesDaConversa(true);
    if (state.threadInner) { state.threadInner.remove(); state.threadInner = null; }
    var inner = ensureThreadInner();
    inner.innerHTML = "<p class=\"msg-meta\">" + T("Carregando…", "Loading…") + "</p>";
    renderConversations();
    // Skill salva na conversa (assets/chat-skills.js mostra a barra acima da caixa de mensagem).
    definirSkill("");
    skillCarregando = id;
    sb.from("conversations").select("skill").eq("id", id).maybeSingle().then(function (r) {
      if (skillCarregando === id) skillCarregando = null;
      if (state.conversationId === id && r && r.data && r.data.skill) definirSkill(r.data.skill);
    }, function () { if (skillCarregando === id) skillCarregando = null; });
    sb.from("messages").select("role,content,created_at,model").eq("conversation_id", id).order("created_at", { ascending: true })
      .then(function (r) {
        // O usuário pode ter trocado de conversa enquanto esta carregava: só renderiza se ainda for a ativa.
        if (state.conversationId !== id || state.threadInner !== inner) return;
        inner.innerHTML = "";
        (r.data || []).forEach(function (m) { appendMessage(m.role, m.content, m.model); });
        scrollBottom();
      });
  }

  function appendMessage(role, content, modelo) {
    var inner = ensureThreadInner();
    var el = document.createElement("article");
    el.className = "msg msg-" + role;
    // Usuário: balão à direita, sem avatar. Resposta: cartão com a marca e o nome do modelo no topo.
    el.innerHTML = role === "user" ? "<div class=\"msg-body\"></div>"
      : "<div class=\"msg-cab\"><span class=\"msg-av\" aria-hidden=\"true\"><img src=\"" + ASSETS + "trustio-mark.svg\" alt=\"\"></span><b class=\"msg-quem\">Trustio</b></div><div class=\"msg-body\"></div>";
    if (role !== "user") marcarModelo(el, modelo);
    var body = el.querySelector(".msg-body");
    if (role === "user") body.innerHTML = renderUsuario(content); else { body.innerHTML = render(content); desenhar(body); }
    inner.appendChild(el);
    if (role !== "user") { el._texto = content || ""; if (content && window.TrustioVoz) window.TrustioVoz.decorar(el); }
    return el;
  }

  // Mensagem do usuário: texto como veio, e cada anexo (texto extraído por OCR) recolhido.
  var RE_ANEXO = /\n*\[\[anexo: ([^\]\n]*)\]\]\n([\s\S]*?)\n\[\[\/anexo\]\]/g;
  function renderUsuario(content) {
    var html = "", ultimo = 0, m, texto = String(content || "");
    RE_ANEXO.lastIndex = 0;
    function trecho(t) { t = t.trim(); return t ? "<p>" + esc(t).replace(/\n/g, "<br>") + "</p>" : ""; }
    while ((m = RE_ANEXO.exec(texto))) {
      html += trecho(texto.slice(ultimo, m.index));
      html += "<details class=\"msg-anexo\"><summary><span aria-hidden=\"true\">📎</span> " + esc(m[1]) + "</summary><pre>" + esc(m[2]) + "</pre></details>";
      ultimo = RE_ANEXO.lastIndex;
    }
    return html + trecho(texto.slice(ultimo));
  }

  // Resposta de um modelo com marca conhecida (Flash, Heavy Thinking): o avatar mostra a marca dele.
  function iconeDoModelo(id) {
    if (!id) return null;
    var m = state.modelos.filter(function (x) { return x.id === id; })[0];
    var ic = (m && m.icone) || ICONE_POR_ID[id];
    return ic && ICONES[ic] ? ic : null;
  }
  function rotuloDoModelo(id) {
    var m = state.modelos.filter(function (x) { return x.id === id; })[0];
    return m ? m.rotulo : ({ "trustio": "Trustio+18 Super Flash", "trustio-flash": "Trustio Flash", "trustio-heavy": "Trustio Heavy Thinking", "trustio-thunderbolt": "Trustio X-Thunderbolt",
      "trustio-glm": "GLM 5.3 Cybersecurity Max", "trustio-kimi-uncensored": "Kimi K3.1 Pro Uncensored", "trustio-kimi": "Kimi K3.1 Pro Abliterated", "trustio-imagem": T("Trustio · Imagem", "Trustio · Image") })[id] || "";
  }
  function marcarModelo(el, modelo) {
    var ic = iconeDoModelo(modelo), av = el.querySelector(".msg-av"), quem = el.querySelector(".msg-quem");
    if (quem && rotuloDoModelo(modelo)) quem.textContent = rotuloDoModelo(modelo);
    if (!ic || !av) return;
    av.textContent = "";
    var img = document.createElement("img"); img.src = ASSETS + "modelos/" + ic + ".svg"; img.alt = "";
    av.appendChild(img);
    av.classList.add("tem-modelo");
    av.title = rotuloDoModelo(modelo);
  }

  function scrollBottom() { thread.scrollTop = thread.scrollHeight; }

  // A conversa encheu o contexto do modelo: não dá para continuar nela. Uma aba nova
  // começa uma conversa nova (sem conversation_id), com o contexto vazio.
  // "Nova conversa" (o mesmo botão da barra lateral) sai da sessão cheia; a antiga fica no histórico.
  // Janela cheia. No teste grátis, o aviso também convida a assinar (os planos pagos têm janela
  // maior). Só o texto muda: quem decide a janela é o servidor, pelo plano da reserva. Supõe o
  // gateway da Trustio, que anuncia janela por plano (trustio_contexto); sem isso, as duas seriam iguais.
  function sessaoCheia(janela) {
    state.sessaoCheia = true;
    var nova = "<button type=\"button\" data-nova-conversa>" + T("Nova conversa", "New conversation") + "</button>";
    if (state.lead && !semCota()) {
      var n = Number(janela), mil = Number.isFinite(n) && n > 0 ? Math.floor(n / 1000) : 0;
      var tamanho = mil > 0 ? T(" de " + mil + " mil tokens", " of " + mil + "K tokens") : "";
      showNotice(T("Esta conversa chegou ao limite" + tamanho + " do teste grátis. Assine um plano para ter conversas mais longas, ou comece uma nova conversa; esta fica salva no histórico. ",
        "This conversation reached the free trial limit" + tamanho + ". Subscribe to a plan for longer conversations, or start a new conversation; this one stays saved in your history. ") + nova + linkPlanos());
    } else {
      showNotice(T("Esta conversa ficou longa demais para o modelo. Comece uma nova conversa para continuar; esta fica salva no histórico. ", "This conversation got too long for the model. Start a new conversation to continue; this one stays saved in your history. ") + nova);
    }
    input.disabled = true; sendBtn.disabled = true;
  }

  // ---------------------------------------------------------------- envio
  // opcoes (assets/voz.js): { fala: "1" | "conversa", modelo } para gravações do microfone.
  function send(text, opcoes) {
    opcoes = opcoes || {};
    text = String(text || "").trim();
    if (state.sending || state.sessaoCheia) return;
    if (anexos.some(function (a) { return a.estado === "lendo"; })) {
      showNotice(T("Aguarde terminar a leitura dos anexos.", "Wait for the attachments to finish reading."));
      return;
    }
    // Anexo que não pôde ser lido não some calado do envio: a pessoa decide (tira e manda).
    var ruins = anexos.filter(function (a) { return a.estado === "erro" || a.estado === "vazio"; });
    if (ruins.length) {
      showNotice(esc(T("Remova antes de enviar o que não pôde ser lido: ", "Remove what couldn't be read before sending: ") + ruins.map(function (a) { return a.nome; }).join(", ")));
      return;
    }
    var prontos = anexos.filter(function (a) { return a.estado === "pronto"; });
    if (!text && !prontos.length) return;
    // Modo imagem: a mensagem é a descrição da imagem; só texto, sem anexos nem voz.
    var modoImagem = !!(state.modoImagem && !opcoes.fala);
    if (modoImagem && (prontos.length || !text)) {
      showNotice(T("Para gerar uma imagem, escreva a descrição sem anexos.", "To generate an image, write the description without attachments."));
      return;
    }
    // O que foi digitado e os anexos, para devolver à caixa se o envio for recusado.
    var rascunho = { texto: text, anexos: anexos.slice() };
    // Texto digitado nunca vira bloco de anexo na tela.
    text = semMarcador(text);
    // Fala gravada: a transcrição é a mensagem (o servidor a usa no lugar do texto vazio).
    if (!text && !opcoes.fala) text = T("Analise o conteúdo dos anexos.", "Analyze the content of the attachments.");
    if (text.length > LIMITE_MENSAGEM - 1000) {
      showNotice(T("Mensagem longa demais. Divida em partes menores.", "Message too long. Split it into smaller parts."));
      return;
    }
    if (state.fechado) { input.value = ""; autosize(); return; }
    if (!state.user.email_confirmed_at) { showNotice(T("Confirme seu e-mail antes de conversar. ", "Confirm your email before chatting. ") + "<button type=\"button\" data-resend-confirm>" + T("Reenviar link", "Resend link") + "</button>"); return; }
    state.sending = true;
    var envioFalhou = false;
    // Mandar mensagem também é escolher: a retomada pendente não troca mais de conversa.
    state.escolhas++;
    showNotice("");
    input.value = ""; autosize();
    sendBtn.disabled = true; input.disabled = true;
    // Id deste envio: o botão parar pede à função que pare exatamente esta resposta (e nenhuma outra).
    var pedidoId = novoIdDePedido();
    var parando = false, leitor = null, travaParada = null;
    var cortarFetch = window.AbortController ? new AbortController() : null;
    if (pararBtn) { sendBtn.hidden = true; pararBtn.hidden = false; pararBtn.disabled = false; }
    text += blocosDeAnexo(prontos, LIMITE_MENSAGEM - text.length);
    // As fotos também vão como imagem (cópia reduzida), para o modelo ver o que não é texto.
    var imagens = prontos.filter(function (a) { return a.imagem; }).map(function (a) { return a.imagem; });
    var audio = prontos.filter(function (a) { return a.audio; })[0] || null;
    anexos = []; renderAnexos();
    var textoVisivel = text;
    if (audio) textoVisivel += "\n\n[[anexo: " + T("Áudio · transcrevendo", "Audio · transcribing") + "]]\n" + T("Aguarde a transcrição em português do Brasil.", "Waiting for the audio transcription.") + "\n[[/anexo]]";
    var userEl = appendMessage("user", textoVisivel);
    // Envio recusado antes de começar: a mensagem sai da conversa e volta para a caixa.
    function devolverRascunho() {
      if (userEl.parentNode) userEl.remove();
      input.value = rascunho.texto; autosize();
      // Gravação do microfone que falhou não volta para a caixa: travaria a próxima ("um áudio por vez").
      anexos = opcoes.fala ? rascunho.anexos.filter(function (a) { return !a.audio; }) : rascunho.anexos;
      renderAnexos();
      if (opcoes.aoFalhar) opcoes.aoFalhar();
    }
    var pending = appendMessage("assistant", "", modoImagem ? "trustio-imagem" : modeloParaEnviar(opcoes.modelo));
    pending.classList.add("msg-pending");
    var body = pending.querySelector(".msg-body");
    var full = "", avisado = false, dicaFila = null;

    // Raciocínio do modelo (à parte, recolhível) e progresso da resposta. O tamanho
    // final não é conhecido de antemão: a porcentagem é contra o teto de tokens que a
    // função informa ("limite", só quando há teto configurado) e vai a 100% ao terminar.
    // A contagem é a do modelo ("n"); sem ela, um por trecho recebido.
    var col = document.createElement("div");
    col.className = "msg-col";
    pending.replaceChild(col, body);
    var think = document.createElement("details");
    think.className = "msg-think"; think.hidden = true; think.open = true;
    think.innerHTML = "<summary></summary><div class=\"msg-think-text\"></div>";
    var thinkSum = think.querySelector("summary"), thinkText = think.querySelector(".msg-think-text");
    var prog = document.createElement("div");
    prog.className = "msg-progress";
    prog.setAttribute("role", "progressbar"); prog.setAttribute("aria-valuemin", "0"); prog.setAttribute("aria-valuemax", "100"); prog.setAttribute("aria-valuenow", "0");
    prog.innerHTML = "<span class=\"msg-progress-bar\"><span></span></span><small></small>";
    var progFill = prog.querySelector(".msg-progress-bar span"), progTxt = prog.querySelector("small");
    col.appendChild(think); col.appendChild(body); col.appendChild(prog);
    var limite = 0, tokens = 0, tokensPensando = 0, inicio = Date.now(), interrompida = false;
    // Velocidade (assets/velocidade.js): a informada pelo modelo ("v") ou a medida desde o primeiro token.
    var medidor = window.TrustioVelocidade ? window.TrustioVelocidade.medidor() : null;
    function velocidade() { return medidor ? window.TrustioVelocidade.rotulo(medidor.taxa()) : ""; }
    function contar(d) {
      tokens = typeof d.n === "number" && d.n >= tokens ? d.n : tokens + 1;
      if (medidor) medidor.marcar(tokens, Date.now(), d.v);
    }
    function mostrarProgresso() {
      var fase = parando ? T("Parando…", "Stopping…") : full ? T("Escrevendo…", "Writing…") : modoImagem ? T("Gerando a imagem…", "Generating the image…") : T("Pensando…", "Thinking…");
      if (limite) {
        var p = Math.min(99, Math.floor(tokens / limite * 100));
        progFill.style.width = p + "%";
        prog.setAttribute("aria-valuenow", String(p));
        progTxt.textContent = fase + " " + p + "%" + velocidade();
      } else {
        prog.classList.add("is-open");
        prog.removeAttribute("aria-valuenow");
        progTxt.textContent = fase + velocidade();
      }
      thinkSum.textContent = T("Raciocínio", "Reasoning");
    }
    mostrarProgresso();
    scrollBottom();
    thread.setAttribute("aria-busy", "true");

    function marcarParada() {
      var seg = ((Date.now() - inicio) / 1000).toFixed(1);
      progFill.style.width = "100%"; prog.setAttribute("aria-valuenow", "100");
      prog.classList.remove("is-open"); prog.classList.add("is-done");
      progTxt.textContent = T("Interrompida por você", "Stopped by you") + (tokens ? " · " + tokens + " tokens" : "") + " · " + (EN ? seg : seg.replace(".", ",")) + " s" + velocidade();
      if (!full) body.innerHTML = "<p class=\"msg-parada\">" + esc(T("Interrompida por você antes de começar a responder.", "Stopped by you before the answer started.")) + "</p>";
    }
    // Sem resposta da função em 15 s (ou se o pedido de parar falhar), para só aqui na página.
    function cortarAqui() {
      if (leitor) leitor.cancel().catch(function () {});
      else if (cortarFetch) cortarFetch.abort();
    }
    // A resposta continua chegando até a função confirmar (cerca de 1 s): o que aparece é o que fica salvo.
    state.pararResposta = function () {
      if (parando) return;
      parando = true;
      if (pararBtn) pararBtn.disabled = true;
      progTxt.textContent = T("Parando…", "Stopping…");
      if (window.TrustioVoz && window.TrustioVoz.parar) window.TrustioVoz.parar();
      travaParada = setTimeout(cortarAqui, 15000);
      sb.auth.getSession().then(function (r) {
        var session = r.data && r.data.session;
        if (!session) throw new Error("sem_sessao");
        return fetch(CFG.chatEndpoint, {
          method: "POST",
          headers: { "Authorization": "Bearer " + session.access_token, "apikey": CFG.key, "Content-Type": "application/json" },
          body: JSON.stringify({ parar: pedidoId })
        });
      }).then(function (res) { if (!res.ok) throw new Error("parar_http_" + res.status); })
        .catch(function (err) { console.error(err); cortarAqui(); });
    };

    sb.auth.getSession().then(function (r) {
      var session = r.data && r.data.session;
      if (!session) throw new Error("sem_sessao");
      var headers = { "Authorization": "Bearer " + session.access_token, "apikey": CFG.key };
      var payload;
      if (audio) {
        payload = new FormData();
        payload.append("message", text);
        if (state.conversationId) payload.append("conversation_id", state.conversationId);
        if (imagens.length) payload.append("imagens", JSON.stringify(imagens));
        var modeloEnvio = modeloParaEnviar(opcoes.modelo);
        if (modeloEnvio !== null) payload.append("modelo", modeloEnvio);
        if (opcoes.fala) payload.append("fala", opcoes.fala);
        payload.append("pedido_id", pedidoId);
        if (skillAtual() !== null) payload.append("skill", skillAtual());
        payload.append("audio_language", EN ? "en" : "pt");
        payload.append("audio", audio.file, audio.nome);
      } else {
        headers["Content-Type"] = "application/json";
        payload = JSON.stringify(Object.assign({ conversation_id: state.conversationId, message: text, pedido_id: pedidoId },
          modoImagem ? { modo: "imagem", idioma: EN ? "en" : "pt" } : {},
          imagens.length ? { imagens: imagens } : {},
          (function () { var m = modeloParaEnviar(); return m !== null ? { modelo: m } : {}; })(),
          skillAtual() !== null ? { skill: skillAtual() } : {}));
      }
      // Teste grátis esperando a vez na fila: avisa que assinantes têm prioridade.
      if (!semCota()) dicaFila = setTimeout(function () {
        if (!full) showNotice(esc(T("Sua pergunta ainda não começou a ser respondida. Assinantes têm prioridade na fila do servidor e não esperam entre uma pergunta e outra.",
          "Your question hasn't started being answered yet. Subscribers get priority in the server queue and don't wait between questions.")) + linkPlanos());
      }, DICA_FILA_MS);
      return fetch(CFG.chatEndpoint, {
        method: "POST",
        headers: headers,
        body: payload,
        signal: cortarFetch ? cortarFetch.signal : undefined
      });
    }).then(function (res) {
      if (!res.ok) {
        return res.json().catch(function () { return {}; }).then(function (d) { var e = new Error(d.error || ("http_" + res.status)); e.data = d; e.status = res.status; throw e; });
      }
      LOJA_PERGUNTA.apagar(); // a função aceitou: a cópia da pergunta inicial não faz mais falta
      var reader = leitor = res.body.getReader(), dec = new TextDecoder(), buf = "";
      function pump() {
        return reader.read().then(function (step) {
          if (step.done) return;
          buf += dec.decode(step.value, { stream: true });
          var events = buf.split("\n\n"); buf = events.pop();
          events.forEach(function (ev) {
            var line = ev.split("\n").filter(function (l) { return l.indexOf("data:") === 0; })[0];
            if (!line) return;
            var d; try { d = JSON.parse(line.slice(5)); } catch (e) { return; }
            if (d.conversation_id && !state.conversationId) {
              state.conversationId = d.conversation_id; lembrarConversa(d.conversation_id);
              registrarConversaNova(d.conversation_id, text);
            }
            // GLM pedido, mas a mensagem foi no modelo padrão: sem o pacote ou com o teto do dia atingido.
            if (d.aviso === "glm_exclusivo") {
              showNotice(esc(T("O GLM 5.3 Cybersecurity Max é exclusivo do pacote Cybersecurity Max; esta resposta veio do modelo padrão. ",
                "GLM 5.3 Cybersecurity Max is exclusive to the Cybersecurity Max package; this answer came from the default model. ")) +
                "<a href=\"" + esc(LINK_PACOTE_GLM) + "\">" + T("Ver o pacote", "See the package") + "</a>");
            } else if (d.aviso === "glm_limite_diario") {
              showNotice(esc(T("Você usou as " + (d.aviso_limite || "") + " mensagens de hoje no GLM 5.3 Cybersecurity Max; esta resposta veio do modelo padrão. Amanhã libera de novo.",
                "You've used today's " + (d.aviso_limite || "") + " GLM 5.3 Cybersecurity Max messages; this answer came from the default model. It resets tomorrow.")));
            } else if (d.aviso === "kimi_uncensored_limite_diario") {
              showNotice(esc(T("Você usou as " + (d.aviso_limite || "") + " mensagens de hoje no Kimi K3.1 Pro Uncensored; esta resposta veio do modelo padrão. Amanhã libera de novo.",
                "You've used today's " + (d.aviso_limite || "") + " Kimi K3.1 Pro Uncensored messages; this answer came from the default model. It resets tomorrow.")));
            } else if (d.aviso === "kimi_uncensored_so_texto") {
              showNotice(T("O Kimi K3.1 Pro Uncensored lê só texto; esta resposta veio do Trustio+18 Super Flash.",
                "Kimi K3.1 Pro Uncensored reads text only; this answer came from Trustio+18 Super Flash."));
            } else if (d.aviso === "kimi_so_texto") {
              showNotice(T("O Kimi K3.1 Pro Abliterated lê só texto; esta resposta veio do Trustio+18 Super Flash.",
                "Kimi K3.1 Pro Abliterated reads text only; this answer came from Trustio+18 Super Flash."));
            }
            if (d.cota === "kimi" && typeof d.kimi_restantes === "number") atualizarRestantesKimi(d.kimi_restantes);
            // A função confirma a skill que valeu nesta mensagem (null = nenhuma).
            if ("skill" in d) definirSkill(d.skill || "");
            if (typeof d.mensagem_usuario === "string") {
              var userBody = userEl.querySelector(".msg-body");
              if (userBody) userBody.innerHTML = renderUsuario(d.mensagem_usuario);
            }
            if (d.modelo && d.modelo !== (pending.dataset.modelo || "")) {
              pending.dataset.modelo = d.modelo;
              var avAtual = pending.querySelector(".msg-av");
              if (avAtual && iconeDoModelo(d.modelo)) marcarModelo(pending, d.modelo);
              else if (avAtual && avAtual.classList.contains("tem-modelo")) { avAtual.classList.remove("tem-modelo"); avAtual.textContent = "T"; avAtual.removeAttribute("title"); }
            }
            if (d.limite) { limite = Number(d.limite) || 0; prog.classList.remove("is-open"); mostrarProgresso(); }
            if ((d.raciocinio || d.delta || d.buscando) && dicaFila) { clearTimeout(dicaFila); dicaFila = null; showNotice(""); }
            if (d.raciocinio) {
              contar(d);
              // Tokens só do raciocínio ("nr", da função); sem ele, o total até a resposta começar.
              tokensPensando = typeof d.nr === "number" ? d.nr : (full ? tokensPensando : tokens);
              if (think.hidden) think.hidden = false;
              var noFim = thinkText.scrollTop + thinkText.clientHeight >= thinkText.scrollHeight - 8;
              thinkText.textContent += d.raciocinio;
              if (noFim) thinkText.scrollTop = thinkText.scrollHeight;
              mostrarProgresso(); scrollBottom();
            }
            if (d.buscando) {
              // Busca na web: a resposta mostra o que está sendo pesquisado (texto puro, nunca HTML).
              var selo = pending.querySelector(".msg-busca");
              if (!selo) { selo = document.createElement("div"); selo.className = "msg-busca"; body.parentNode.insertBefore(selo, body); }
              var item = document.createElement("span");
              item.className = "msg-busca-item is-ativa";
              item.dataset.consulta = String(d.buscando).slice(0, 300);
              item.textContent = T("Pesquisando na web: ", "Searching the web: ") + "“" + item.dataset.consulta + "”";
              selo.appendChild(item);
              progTxt.textContent = T("Pesquisando na web…", "Searching the web…");
              if (window.TrustioVoz && window.TrustioVoz.buscando) window.TrustioVoz.buscando();
            }
            if (typeof d.busca_resultados === "number") {
              var ativa = pending.querySelector(".msg-busca-item.is-ativa");
              if (ativa) {
                ativa.classList.remove("is-ativa");
                ativa.textContent = T("Pesquisou na web: ", "Searched the web: ") + "“" + ativa.dataset.consulta + "” · " +
                  d.busca_resultados + " " + (d.busca_resultados === 1 ? T("fonte", "source") : T("fontes", "sources"));
              }
              // O modelo ainda lê os resultados antes da primeira palavra (alguns segundos): o aviso diz isso,
              // em vez de continuar em "Pesquisando…" com a busca já feita.
              if (!full) progTxt.textContent = T("Lendo os resultados…", "Reading the results…");
            }
            if (d.delta) {
              // Primeiro trecho da resposta: o raciocínio recolhe e a resposta fica em foco.
              if (!full && !think.hidden) think.open = false;
              contar(d); full += d.delta; body.innerHTML = render(full); desenhar(body); mostrarProgresso(); scrollBottom();
              // Conversa por voz: cada frase completa já começa a ser falada (assets/voz.js).
              if (window.TrustioVoz && window.TrustioVoz.trecho) window.TrustioVoz.trecho(pending, full);
            }
            if (!d.delta && !d.raciocinio && typeof d.n === "number" && !d.done) { contar(d); mostrarProgresso(); }
            if (d.error) {
              avisado = true;
              if (d.error === "stream_interrompido") interrompida = true;
              if (!full) body.textContent = "";
              var ativaErro = pending.querySelector(".msg-busca-item.is-ativa");
              if (ativaErro) ativaErro.classList.remove("is-ativa");
              if (d.error === "contexto_cheio") { if (!full) body.textContent = ""; sessaoCheia(d.janela); return; }
              showNotice(d.error === "resposta_vazia"
                ? T("O modelo não devolveu resposta desta vez, e a mensagem não foi descontada. Tente enviar de novo.", "The model didn't return an answer this time, and the message wasn't counted. Try sending again.")
                : T("A resposta foi interrompida. Tente enviar de novo.", "The answer was cut off. Try sending again."));
            }
            if (d.done && d.parado) {
              if (typeof d.n === "number") contar(d);
              marcarParada();
              afterDone(d);
              pending._texto = full;
              return;
            }
            if (d.done) {
              if (typeof d.n === "number") contar(d);
              if (typeof d.nr === "number" && !think.hidden) { tokensPensando = d.nr; thinkSum.textContent = T("Raciocínio", "Reasoning") + " · " + tokensPensando + " tokens"; }
              var seg = ((Date.now() - inicio) / 1000).toFixed(1);
              progFill.style.width = "100%"; prog.setAttribute("aria-valuenow", "100");
              prog.classList.add("is-done");
              progTxt.textContent = (interrompida
                ? T("Interrompida", "Interrupted")
                : d.fim === "length"
                  ? T("A resposta ficou longa e foi cortada. Peça \u201ccontinue\u201d para ver o resto.", "The answer got long and was cut off. Ask \u201ccontinue\u201d to see the rest.")
                  : T("Concluída", "Done")) + " · " + tokens + " tokens · " + (EN ? seg : seg.replace(".", ",")) + " s" + velocidade()
                + (d.contexto && d.janela ? T(" · sessão ", " · session ") + Math.min(100, Math.round(d.contexto / d.janela * 100)) + "%" : "");
              // Sessão cheia é o contexto do modelo quase todo usado (a próxima mensagem não
              // caberia), não a resposta ter batido no teto de tokens por resposta.
              if (d.contexto && d.janela && d.contexto >= d.janela * 0.95) sessaoCheia(d.janela);
              afterDone(d);
              // Voz: o botão "Ouvir" aparece na resposta; na conversa por voz, ela é lida em voz alta.
              pending._texto = full;
              // Pediu para parar e a resposta terminou antes da confirmação: não lê em voz alta.
              if (full && !interrompida && !parando && window.TrustioVoz) window.TrustioVoz.respostaPronta(pending);
            }
          });
          return pump();
        });
      }
      return pump().then(function () {
        // Parou só aqui (a função não confirmou a tempo): marca a resposta como interrompida.
        if (parando) { if (!prog.classList.contains("is-done")) marcarParada(); return; }
        // Fluxo terminou sem texto e sem aviso do servidor: não some calado.
        if (!full && !avisado) {
          body.textContent = "";
          showNotice(T("A resposta não chegou. Recarregue a conversa em instantes; se ela terminar no servidor, aparece no histórico.", "The answer didn't arrive. Reload the conversation in a moment; if it finishes on the server, it shows up in the history."));
        }
      });
    }).catch(function (err) {
      var code = err && err.message;
      if (code === "sem_sessao" || (err && err.status === 401)) { location.replace(CFG.loginPath); return; }
      envioFalhou = true;
      // Parou aqui antes de a função responder: ela pode ainda terminar e salvar a resposta.
      if (parando && err && err.name === "AbortError") {
        pending.remove();
        showNotice(T("Parado. Se o servidor já tinha começado a responder, a resposta aparece no histórico.", "Stopped. If the server had already started answering, the answer shows up in your history."));
        return;
      }
      devolverRascunho();
      // Parou antes de o modelo começar: nada foi gravado nem descontado, e a mensagem volta para a caixa.
      if (code === "parado") { pending.remove(); return; }
      if (code === "trial_esgotado") { pending.remove(); if (state.lead) { state.lead.status = "trial_esgotado"; state.lead.teste_fim = (err && err.data && err.data.trial_ends_at) || new Date().toISOString(); } renderMe(); }
      else if (code === "email_nao_confirmado") { pending.remove(); showNotice(T("Confirme seu e-mail antes de conversar. ", "Confirm your email before chatting. ") + "<button type=\"button\" data-resend-confirm>" + T("Reenviar link", "Resend link") + "</button>"); }
      else if (code === "acesso_revogado") { pending.remove(); fechar(true, { motivo: "acesso_revogado" }); }
      else if (code === "chat_ainda_fechado") { pending.remove(); fechar(true, (err && err.data) || {}); }
      else if (code === "modelo_nao_configurado") { pending.remove(); fechar(true, { motivo: "sem_modelo" }); }
      else if (code === "contexto_cheio") { pending.remove(); sessaoCheia((err && err.data && err.data.janela) || 0); }
      else if (code === "mensagem_longa") { pending.remove(); showNotice(T("Mensagem longa demais, mesmo com os anexos cortados. Divida em partes menores.", "Message too long, even with the attachments trimmed. Split it into smaller parts.")); }
      else if (code === "audio_indisponivel") { pending.remove(); showNotice(T("Não foi possível transcrever o áudio agora. O arquivo voltou para o rascunho; tente novamente em instantes.", "The audio could not be transcribed right now. It was returned to your draft; try again shortly.")); }
      else if (code === "audio_sem_fala") { pending.remove(); showNotice(T("Não encontrei fala clara nesse áudio. Confira o arquivo e tente novamente.", "I couldn't find clear speech in that audio. Check the file and try again.")); }
      else if (code === "audio_grande_demais") { pending.remove(); showNotice(T("O áudio passa do limite de 10 MB.", "The audio exceeds the 10 MB limit.")); }
      else if (code === "audio_formato_invalido") { pending.remove(); showNotice(T("Este formato de áudio não é aceito. Use MP3, M4A, WAV, OGG ou FLAC.", "This audio format isn't supported. Use MP3, M4A, WAV, OGG, or FLAC.")); }
      else if (code === "somente_texto") { pending.remove(); showNotice(esc(T("No teste grátis o chat é só texto: fotos e áudio ficam para quem assina. Remova o anexo e envie de novo.",
        "The free trial is text only: photos and audio are for subscribers. Remove the attachment and send again.")) + linkPlanos()); }
      else if (code === "imagem_invalida") { pending.remove(); showNotice(T("Uma das imagens não pôde ser lida. Remova-a e envie de novo.", "One of the images couldn't be read. Remove it and send again.")); }
      else if (code === "imagem_indisponivel") { pending.remove(); showNotice(T("A leitura de imagens está indisponível. A imagem voltou para o rascunho; tente novamente em instantes.", "Image understanding is unavailable. The image was returned to your draft; try again shortly.")); }
      else if (code === "aguarde_resposta") { pending.remove(); showNotice(esc(T("Sua pergunta anterior ainda está sendo respondida. No teste grátis, uma pergunta por vez; quem assina não precisa esperar uma terminar para mandar a próxima.",
        "Your previous question is still being answered. On the free trial it's one question at a time; subscribers don't have to wait for one to finish before sending the next.")) + linkPlanos()); }
      else if (code === "aguarde_intervalo") { pending.remove(); showNotice(esc(T("Aguarde " + ((err.data && err.data.retry_after) || 5) + " s para mandar a próxima pergunta.",
        "Wait " + ((err.data && err.data.retry_after) || 5) + " s before sending the next question."))); }
      else if (code === "modelo_indisponivel") { pending.remove(); showNotice(T("O modelo não respondeu agora. Tente novamente em instantes.", "The model didn't respond just now. Try again in a moment.")); }
      else if (code === "geracao_so_mensal") { pending.remove(); if (state.imagens) state.imagens.liberado = false; definirModoImagem(false); renderModoImagem(); showNotice(esc(T("Gerar imagens é exclusivo da assinatura mensal, semestral ou anual do chat.", "Image generation is included in the monthly, semiannual or annual chat subscription.")) + linkPlanos()); }
      else if (code === "geracao_recusada") { pending.remove(); showNotice(T("Não posso gerar essa imagem: imagens com nudez ou conteúdo sexual não são criadas. Reescreva a descrição e tente de novo.", "I can't generate that image: images with nudity or sexual content aren't created. Rewrite the description and try again.")); }
      else if (code === "geracao_limite_diario") { pending.remove(); showNotice(esc(T("Você chegou ao limite de " + ((err.data && err.data.limite) || "") + " imagens por dia. Amanhã libera de novo.", "You've reached the limit of " + ((err.data && err.data.limite) || "") + " images per day. It resets tomorrow."))); }
      else if (code === "geracao_so_texto") { pending.remove(); showNotice(T("Para gerar uma imagem, escreva a descrição sem anexos.", "To generate an image, write the description without attachments.")); }
      else if (code === "kimi_limit") {
        pending.remove();
        var dados = (err && err.data) || {};
        if (typeof dados.restantes === "number") atualizarRestantesKimi(dados.restantes, dados.saldo_pacote);
        var urlKimi = dados.compra_url || state.kimiCompraUrl;
        showNotice(esc(T(
          "Você usou as 50 perguntas de hoje do Kimi K3.1 Pro Abliterated e não há perguntas extras nesta conta. O limite diário volta à meia-noite, no horário de Brasília.",
          "You've used today's 50 Kimi K3.1 Pro Abliterated questions and have no extra questions left. The daily limit resets at midnight, Brasília time."
        )) + (urlKimi ? " <a href=\"" + esc(urlKimi) + "\">" + esc(T("Comprar 50 por US$ 10", "Buy 50 for US$ 10")) + "</a>" : ""));
      }
      else if (code === "kimi_indisponivel") { pending.remove(); showNotice(T("O Kimi K3.1 Pro Abliterated não está disponível agora.", "Kimi K3.1 Pro Abliterated isn't available right now.")); }
      else if (code === "geracao_indisponivel") { pending.remove(); showNotice(T("A geração de imagens não respondeu agora. Tente novamente em instantes.", "Image generation didn't respond just now. Try again in a moment.")); }
      else { pending.remove(); showNotice(esc(T("Não foi possível enviar", "We couldn't send that") + (code && code !== "Failed to fetch" && code !== "Load failed" ? " (" + code + ")" : "") + T(". Tente de novo em instantes.", ". Try again in a moment."))); console.error(err); }
    }).then(function () {
      if (dicaFila) { clearTimeout(dicaFila); dicaFila = null; }
      if (travaParada) { clearTimeout(travaParada); travaParada = null; }
      state.pararResposta = null;
      if (pararBtn) { pararBtn.hidden = true; sendBtn.hidden = false; }
      pending.classList.remove("msg-pending");
      if (!prog.classList.contains("is-done")) prog.remove();
      if (!body.innerHTML && pending.parentNode) pending.remove();
      state.sending = false;
      thread.setAttribute("aria-busy", "false");
      // O envio falhou, mas o servidor pode ter criado a conversa antes: a lista confere com o banco.
      if (envioFalhou && state.user) loadConversations().then(null, function () { /* fica a lista atual */ });
      if (!state.fechado && !state.sessaoCheia && !testeEncerrado()) { input.disabled = false; sendBtn.disabled = false; if (!TOQUE) input.focus(); }
    });
  }

  function afterDone(d) {
    if (state.lead && !d.devolvida) {
      if (d.cota !== "kimi") state.lead.mensagens_usadas = (state.lead.mensagens_usadas || 0) + 1;
      if (d.cota === "kimi" && typeof d.kimi_restantes === "number") atualizarRestantesKimi(d.kimi_restantes);
      if (d.trial_ends_at) state.lead.teste_fim = d.trial_ends_at;
      if (!semCota() && state.lead.status !== "assinante") state.lead.status = "ativo";
    }
    renderMe();
    var atual = state.conversations.filter(function (c) { return c.id === d.conversation_id; })[0];
    // Desconhecida, ou entrou na lista por registrarConversaNova: o título e as datas do servidor valem.
    if (!atual || atual.provisoria) loadConversations().then(function () {
      var c = state.conversations.filter(function (x) { return x.id === d.conversation_id; })[0];
      if (c && state.conversationId === c.id) convTitle.textContent = c.title;
      if (state.conversationId) botoesDaConversa(true);
    }, function () { /* sem rede agora: a linha provisória fica até a próxima atualização */ }); else {
      state.conversations.sort(function (a, b) { return a.id === d.conversation_id ? -1 : b.id === d.conversation_id ? 1 : 0; });
      renderConversations();
    }
  }

  // A função chat cria a conversa antes de começar a responder e manda o id no primeiro evento.
  // A linha entra na barra lateral nessa hora, com o mesmo título que o servidor gravou (o começo
  // da pergunta, sem o texto dos anexos): se a resposta demorar, for parada ou a conexão cair,
  // a conversa já está na lista, sem precisar recarregar a página.
  function registrarConversaNova(id, pergunta) {
    if (state.conversations.some(function (c) { return c.id === id; })) return;
    var base = String(pergunta || "").split("\n\n[[anexo: ")[0].trim() || String(pergunta || "").trim();
    var titulo = base.length > 60 ? base.slice(0, 57).replace(/\s+$/, "") + "…" : base;
    var agora = new Date().toISOString();
    state.conversations.unshift({ id: id, title: titulo || T("Conversa", "Conversation"), created_at: agora, updated_at: agora, provisoria: true });
    convTitle.textContent = titulo || T("Conversa", "Conversation");
    botoesDaConversa(true);
    renderConversations();
  }

  // Conversas criadas em outra aba ou aparelho: a lista se atualiza quando a pessoa volta para esta
  // aba, no máximo uma vez a cada 20 s, e nunca no meio de um envio, de um renomear ou com um menu aberto.
  var conversasLidasEm = 0;
  function atualizarConversasSeParado() {
    if (!state.user || state.sending || document.hidden || menuAberto) return;
    if (convList.querySelector(".conv-row.is-editando")) return;
    if (Date.now() - conversasLidasEm < 20000) return;
    loadConversations().then(null, function () { /* fica a lista que já estava */ });
  }
  document.addEventListener("visibilitychange", atualizarConversasSeParado);
  window.addEventListener("focus", atualizarConversasSeParado);

  // ---------------------------------------------------------------- anexos (PDF/OCR no navegador, visão do Strata e transcrição local de áudio)
  // Até 3 arquivos por envio. O texto extraído fica em blocos [[anexo: …]] … [[/anexo]].
  // LIMITE_MENSAGEM acompanha o teto da função chat (40 mil), com folga para os marcadores.
  var MAX_ANEXOS = 3, MAX_BYTES = 10 * 1024 * 1024, MAX_TEXTO_ANEXO = 12000, MAX_TEXTO_TOTAL = 30000, LIMITE_MENSAGEM = 39000;
  // "[[anexo" digitado ou dentro de um documento não pode abrir nem fechar um bloco de anexo:
  // um espaço invisível entre os colchetes desfaz o marcador sem mudar o que se lê.
  function semMarcador(t) { return String(t || "").replace(/\[\[(?=\s*\/?\s*anexo)/gi, "[\u200b["); }
  var anexos = [], seqAnexo = 0;
  var anexosEl = $("[data-anexos]"), fileInput = $("[data-file]"), attachBtn = $("[data-attach]");

  function ehPdf(f) { return f.type === "application/pdf" || /\.pdf$/i.test(f.name || ""); }
  function ehAudio(f) {
    return /^audio\/(mpeg|mp4|wav|x-wav|ogg|flac|webm|aac|3gpp)$/i.test(f.type || "") ||
      /\.(mp3|m4a|wav|ogg|oga|flac|webm|aac|3gp)$/i.test(f.name || "");
  }
  function ehDocx(f) { return !!window.TrustioDocx && window.TrustioDocx.ehDocx(f); }
  function tipoAceito(f) { return ehPdf(f) || ehDocx(f) || ehAudio(f) || /^image\/(png|jpe?g|webp|gif|bmp)$/i.test(f.type || ""); }

  function adicionarArquivos(lista) {
    var avisos = [];
    Array.prototype.slice.call(lista || []).forEach(function (f) {
      var nome = f.name || T("imagem", "image");
      if (anexos.length >= MAX_ANEXOS) { avisos.push(T("Máximo de 3 arquivos por envio.", "Up to 3 files per message.")); return; }
      if (window.TrustioDocx && window.TrustioDocx.ehDocAntigo(f)) { avisos.push(nome + ": " + T("é um .doc antigo. No Word, use Arquivo › Salvar como › .docx e envie de novo.", "is an old .doc file. In Word, use File › Save As › .docx and send it again.")); return; }
      if (!tipoAceito(f)) { avisos.push(nome + ": " + T("envie foto, PDF, Word (.docx) ou áudio (MP3, M4A, WAV, OGG, FLAC).", "send a photo, PDF, Word (.docx), or audio (MP3, M4A, WAV, OGG, FLAC).")); return; }
      if (f.size > MAX_BYTES) { avisos.push(nome + ": " + T("passa de 10 MB.", "is over 10 MB.")); return; }
      var audio = ehAudio(f);
      if (audio && anexos.some(function (x) { return x.audio; })) { avisos.push(T("Envie um áudio por vez.", "Send one audio file at a time.")); return; }
      var a = { id: ++seqAnexo, file: f, nome: nome, pdf: ehPdf(f), docx: ehDocx(f), audio: audio, estado: "lendo", progresso: 0 };
      anexos.push(a);
      lerAnexo(a);
    });
    avisos = avisos.filter(function (x, i) { return avisos.indexOf(x) === i; });
    if (avisos.length) showNotice(avisos.map(esc).join("<br>"));
    renderAnexos();
  }

  function lerAnexo(a) {
    if (a.audio) { a.estado = "pronto"; renderAnexos(); return; }
    if (a.docx) {
      // Word: texto extraído no navegador (assets/docx.js), como nos PDFs.
      window.TrustioDocx.extrair(a.file).then(function (r) {
        if (anexos.indexOf(a) < 0) return;
        a.texto = r.texto; a.info = r; a.estado = r.texto ? "pronto" : "vazio";
        renderAnexos();
      }).catch(function (err) {
        console.error("docx", err);
        if (anexos.indexOf(a) < 0) return;
        a.estado = "erro"; renderAnexos();
      });
      return;
    }
    if (!window.TrustioOCR) { a.estado = "erro"; renderAnexos(); return; }
    window.TrustioOCR.extrair(a.file, function (p) {
      a.progresso = p;
      var el = anexosEl.querySelector("[data-anexo-id=\"" + a.id + "\"] .anexo-estado");
      if (el) el.textContent = T("lendo ", "reading ") + Math.round(p * 100) + "%";
    }).catch(function (err) {
      // Foto em que o OCR falha ainda pode ir como imagem; PDF que não lê é erro.
      console.error("ocr", err);
      if (a.pdf) throw err;
      return { texto: "", paginas: 1, lidas: 1, ocr: 1 };
    }).then(function (r) {
      // Foto: além do texto, uma cópia reduzida vai para o modelo ver a imagem.
      if (a.pdf) return [r, null];
      return window.TrustioOCR.miniatura(a.file)
        .then(function (url) { return [r, url]; }, function (err) { console.error("miniatura", err); return [r, null]; });
    }).then(function (par) {
      if (anexos.indexOf(a) < 0) return; // removido enquanto lia
      var r = par[0];
      a.texto = r.texto; a.info = r; a.imagem = par[1];
      a.estado = r.texto || a.imagem ? "pronto" : "vazio";
      renderAnexos();
    }).catch(function (err) {
      console.error("ocr", err);
      if (anexos.indexOf(a) < 0) return;
      a.estado = "erro"; renderAnexos();
    });
  }

  function descricaoAnexo(a) {
    if (a.estado === "lendo") return T("lendo ", "reading ") + Math.round((a.progresso || 0) * 100) + "%";
    if (a.estado === "erro") return T("não foi possível ler", "couldn't read it");
    if (a.estado === "vazio") return T("sem texto legível", "no readable text");
    if (a.audio) return T("áudio · transcrição no envio", "audio · transcribed when sent");
    if (a.docx) return T("documento · ", "document · ") + (a.texto || "").length.toLocaleString(LOCAL) + T(" caracteres", " characters");
    var n = (a.texto || "").length, pags = a.pdf && a.info ? a.info.paginas : 0;
    if (!a.pdf) return n ? T("foto · ", "photo · ") + n.toLocaleString(LOCAL) + T(" caracteres", " characters") : T("foto", "photo");
    return (pags ? pags + (pags === 1 ? T(" página · ", " page · ") : T(" páginas · ", " pages · ")) : "") + n.toLocaleString(LOCAL) + T(" caracteres", " characters");
  }

  function renderAnexos() {
    anexosEl.hidden = !anexos.length;
    anexosEl.innerHTML = anexos.map(function (a) {
      return "<div class=\"anexo-chip is-" + a.estado + "\" data-anexo-id=\"" + a.id + "\">" +
        "<span class=\"anexo-ico\" aria-hidden=\"true\">" + (a.audio ? "AUD" : a.pdf ? "PDF" : a.docx ? "DOC" : "IMG") + "</span>" +
        "<span class=\"anexo-txt\"><b>" + esc(a.nome) + "</b><small class=\"anexo-estado\">" + esc(descricaoAnexo(a)) + "</small></span>" +
        "<button type=\"button\" class=\"anexo-x\" data-anexo-remove aria-label=\"" + esc(T("Remover ", "Remove ") + a.nome) + "\">×</button></div>";
    }).join("");
    // Os botões ficam sobre a caixa de texto; a fileira de anexos acima dela os empurra junto.
    composer.style.setProperty("--anexos-h", (anexos.length ? anexosEl.offsetHeight + 8 : 0) + "px");
    attachBtn.disabled = anexos.length >= MAX_ANEXOS;
    attachBtn.title = anexos.length >= MAX_ANEXOS ? T("Máximo de 3 arquivos por envio", "Up to 3 files per message") : T("Anexar foto, PDF, Word ou áudio (até 3)", "Attach a photo, PDF, Word, or audio (up to 3)");
  }

  // Blocos que vão para o modelo, com teto por anexo e no total (o contexto do modelo é finito).
  function blocosDeAnexo(lista, orcamento) {
    // Orçamento = o que sobra do limite da mensagem depois do texto digitado; os marcadores
    // e nomes também contam (reserva de 200 por anexo).
    var out = "", usado = 0, teto_total = Math.min(MAX_TEXTO_TOTAL, Math.max(0, (orcamento || MAX_TEXTO_TOTAL) - 200 * lista.length));
    lista.forEach(function (a) {
      if (a.audio) return; // a transcrição real é anexada pelo servidor antes de salvar a mensagem
      var livre = teto_total - usado; if (livre <= 200) return;
      // Foto sem texto: o bloco registra no histórico que houve uma foto (a imagem vai à parte).
      var teto = Math.min(MAX_TEXTO_ANEXO, livre), txt = semMarcador(a.texto) || T("(foto sem texto legível; a imagem só vai ao modelo na mensagem em que foi anexada)", "(photo with no readable text; the image only goes to the model in the message it was attached to)"), cortado = txt.length > teto;
      if (cortado) txt = txt.slice(0, teto);
      usado += txt.length;
      var pags = a.pdf && a.info ? a.info.paginas : 0;
      var titulo = a.nome.replace(/[\[\]\n]/g, " ") + (a.pdf || a.docx ? "" : T(" · foto", " · photo")) + (pags ? " · " + pags + (pags === 1 ? T(" página", " page") : T(" páginas", " pages")) : "") + (cortado ? T(" · texto cortado", " · text truncated") : "");
      out += "\n\n[[anexo: " + titulo + "]]\n" + txt + "\n[[/anexo]]";
    });
    return out;
  }

  attachBtn.addEventListener("click", function () { if (!attachBtn.disabled) fileInput.click(); });

  // Modo imagem (chave ao lado do anexo): ligado, a mensagem vira a descrição de uma imagem gerada. Só aparece
  // se a função tem geração ligada; para quem não tem assinatura mensal ou maior, mostra o cadeado e os planos.
  var imgModoBtn = $("[data-img-modo]");
  function definirModoImagem(ligado) {
    state.modoImagem = !!ligado;
    if (imgModoBtn) imgModoBtn.setAttribute("aria-pressed", state.modoImagem ? "true" : "false");
    var caixa = $(".composer-box");
    if (caixa) caixa.classList.toggle("is-imagem", state.modoImagem);
    if (!state.fechado && !state.sessaoCheia) input.placeholder = state.modoImagem ? T("Descreva a imagem que você quer…", "Describe the image you want…") : state.placeholderPadrao;
  }
  function renderModoImagem() {
    if (!imgModoBtn) return;
    var im = state.imagens;
    imgModoBtn.hidden = !(im && im.ligado);
    imgModoBtn.classList.toggle("is-locked", !!(im && im.ligado && !im.liberado));
    imgModoBtn.title = im && im.liberado ? T("Gerar imagem", "Generate image") : T("Gerar imagem (assinatura mensal ou anual)", "Generate image (monthly or annual subscription)");
    if (!(im && im.liberado) && state.modoImagem) definirModoImagem(false);
  }
  if (imgModoBtn) imgModoBtn.addEventListener("click", function () {
    var im = state.imagens;
    if (!im || !im.ligado) return;
    if (!im.liberado) {
      showNotice(esc(T("Gerar imagens é exclusivo da assinatura mensal, semestral ou anual do chat.", "Image generation is included in the monthly, semiannual or annual chat subscription.")) + linkPlanos());
      return;
    }
    definirModoImagem(!state.modoImagem);
    if (!TOQUE) input.focus();
  });
  fileInput.addEventListener("change", function () { adicionarArquivos(fileInput.files); fileInput.value = ""; });
  anexosEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-anexo-remove]"); if (!b) return;
    var id = Number(b.closest("[data-anexo-id]").dataset.anexoId);
    anexos = anexos.filter(function (a) { return a.id !== id; });
    renderAnexos(); input.focus();
  });
  // Colar uma imagem (print) e arrastar arquivos para a conversa também anexam.
  input.addEventListener("paste", function (e) {
    var cd = e.clipboardData; if (!cd || !cd.files || !cd.files.length) return;
    var aceitos = Array.prototype.filter.call(cd.files, tipoAceito);
    if (!aceitos.length) return; // nada anexável: a colagem segue normal
    // Com texto junto (ex.: trecho de página com imagem), o texto entra na caixa normalmente.
    if (!cd.getData("text/plain")) e.preventDefault();
    adicionarArquivos(aceitos);
  });
  ["dragover", "drop"].forEach(function (ev) {
    composer.addEventListener(ev, function (e) {
      if (!e.dataTransfer || Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") < 0) return;
      e.preventDefault();
      if (ev === "drop") adicionarArquivos(e.dataTransfer.files);
    });
  });

  // ---------------------------------------------------------------- UI
  composer.addEventListener("submit", function (e) { e.preventDefault(); send(input.value); });
  if (pararBtn) pararBtn.addEventListener("click", function () { if (state.pararResposta) state.pararResposta(); });
  // Id aleatório de cada envio (UUID v4), para o botão parar.
  function novoIdDePedido() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  input.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || e.isComposing) return;
    if (TOQUE && !e.ctrlKey && !e.metaKey) return;
    // Preferência "Enter envia": ligada, Enter envia e Shift+Enter quebra a linha; desligada,
    // Enter quebra a linha e Ctrl+Enter (⌘+Enter no Mac) envia.
    var envia = state.pref.enter_envia ? !e.shiftKey : (e.ctrlKey || e.metaKey);
    if (envia) { e.preventDefault(); send(input.value); }
  });
  // Teclado virtual aberto (a área visível encolhe): o seletor de modelos recolhe e a conversa
  // ganha o espaço. Volta quando o teclado fecha.
  if (TOQUE && window.visualViewport) {
    var acompanharTeclado = function () {
      var aberto = window.innerHeight - window.visualViewport.height > 140 && document.activeElement === input;
      if (aberto) shell.dataset.teclado = "1"; else delete shell.dataset.teclado;
    };
    window.visualViewport.addEventListener("resize", acompanharTeclado);
    input.addEventListener("blur", function () { setTimeout(acompanharTeclado, 60); });
  }
  function autosize() { input.style.height = "auto"; input.style.height = Math.min(220, input.scrollHeight) + "px"; }
  input.addEventListener("input", autosize);

  // Sugestões e templates são rascunhos editáveis, tratados em chat-templates.js.

  $("[data-new]").addEventListener("click", function () { if (!state.sending) { resetThread(); input.focus(); closeSide(); } });

  deleteBtn.addEventListener("click", function () { if (state.conversationId) apagarConversa(state.conversationId); });
  baixarBtn.addEventListener("click", function () {
    var c = state.conversations.filter(function (x) { return x.id === state.conversationId; })[0];
    if (c) baixarConversas([c]);
  });
  $("[data-conv-busca]").addEventListener("input", function (e) { state.filtro = e.target.value; renderConversations(); });

  $("[data-logout]").addEventListener("click", function () { LOJA_PERGUNTA.apagar(); sb.auth.signOut(); });

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-resend-confirm]");
    if (!t) return;
    t.disabled = true;
    sb.auth.resend({ type: "signup", email: state.user.email, options: { emailRedirectTo: location.origin + CFG.appPath } })
      .then(function () { showNotice(T("Novo link enviado para ", "New link sent to ") + esc(state.user.email) + "."); });
  });

  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-nova-conversa]")) $("[data-new]").click();
  });

  function openSide() { shell.dataset.side = "open"; }
  function closeSide() { delete shell.dataset.side; }
  // Avisos e privacidade (rodapé da barra lateral): em tela baixa o texto abria fora da vista.
  var avisosDet = $(".side-legal-det");
  if (avisosDet) avisosDet.addEventListener("toggle", function () { if (avisosDet.open) avisosDet.scrollIntoView({ block: "nearest" }); });
  $("[data-side-open]").addEventListener("click", openSide);
  $("[data-side-close]").addEventListener("click", closeSide);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSide(); });

  // ---------------------------------------------------------------- minha conta
  // Preferências (tabela preferencias_usuario: só a própria pessoa lê e grava; a função do chat
  // lê estilo, instruções e modelo), foto de perfil (bucket privado "avatares", pasta da conta),
  // exportar e apagar conversas, senha e sessões.
  var PH_ENTER = input.getAttribute("placeholder") || "";
  // Tela de toque: Enter quebra a linha e o botão envia; dica de teclado não serve.
  var PH_CTRL = TOQUE ? PH_ENTER : T("Escreva sua mensagem… (Ctrl+Enter ou ⌘+Enter envia)", "Write your message… (Ctrl+Enter or ⌘+Enter sends)");
  // Cada foto tem nome próprio (derivado de avatar_em): a nova é enviada ao lado da antiga, e a
  // antiga só sai depois que a nova ficou registrada. Uma falha no meio não apaga as duas.
  function caminhoDaFoto(em) { return state.user.id + "/avatar-" + Date.parse(em) + ".jpg"; }
  // Deixa na pasta da conta só o arquivo "manter" (ou nenhum): a foto anterior e qualquer sobra
  // de falha antiga saem. Lista em lotes de 100 até não sobrar nada; erro é repassado.
  function limparPastaDeFotos(manter) {
    var pasta = state.user.id, voltas = 0;
    function lote() {
      return sb.storage.from("avatares").list(pasta, { limit: 100 }).then(function (r) {
        if (r.error) throw r.error;
        var sobras = (r.data || []).map(function (o) { return pasta + "/" + o.name; }).filter(function (c) { return c !== manter; });
        if (!sobras.length) return;
        if (++voltas > 50) throw new Error("limpeza_incompleta");
        return sb.storage.from("avatares").remove(sobras).then(function (x) { if (x.error) throw x.error; return lote(); });
      });
    }
    return lote();
  }
  // Uma operação de foto por vez: duas trocas simultâneas partiriam da mesma foto anterior.
  var fotoOcupada = false;
  function ocuparFoto(sim) {
    fotoOcupada = sim;
    $("[data-foto-trocar]").disabled = sim; $("[data-foto-remover]").disabled = sim;
  }

  function loadPrefs() {
    return sb.from("preferencias_usuario").select("estilo,instrucoes,modelo,enter_envia,fonte,avatar_em").eq("user_id", state.user.id).maybeSingle()
      .then(function (r) {
        if (r.data) Object.keys(r.data).forEach(function (k) { if (r.data[k] !== null || k === "modelo" || k === "avatar_em") state.pref[k] = r.data[k]; });
        aplicarPrefsLocais();
        if (state.pref.avatar_em) carregarAvatar();
      })
      // Sem a tabela (migração ainda não aplicada) o chat segue com o padrão.
      .catch(function () { aplicarPrefsLocais(); });
  }
  function aplicarPrefsLocais() {
    shell.dataset.fonte = state.pref.fonte === "grande" ? "grande" : "normal";
    state.placeholderPadrao = state.pref.enter_envia ? PH_ENTER : PH_CTRL;
    if (!state.fechado && !state.sessaoCheia) input.placeholder = state.modoImagem ? T("Descreva a imagem que você quer…", "Describe the image you want…") : state.placeholderPadrao;
    renderModeloBar();
  }
  // Seletor de modelo na caixa de mensagem (ex.: Trustio Flash / Trustio Heavy Thinking). Aparece
  // com 2+ modelos na lista que a função devolve; a escolha vai em cada envio e fica salva nas
  // preferências (vale em todas as conversas e aparelhos).
  // Modelo só para assinantes (ex.: Trustio X-Thunderbolt) visto por quem está no teste: aparece com
  // cadeado e leva aos planos. A função do chat recusa do mesmo jeito; aqui é só a vitrine.
  // Trancado: só para assinantes (no teste) ou exclusivo de um pacote que a conta não tem (GLM: Cybersecurity Max).
  function bloqueado(m) { return (!!(m && m.assinante) && !semCota()) || !!(m && m.pacote && m.liberado === false); }
  var LINK_PACOTE_GLM = "../planos.html#cyber";
  // Com um modelo só (Kimi exclusivo, sem o parceiro do dia a dia), o id tem de ir no envio.
  // Com dois ou mais, "" é a volta explícita ao padrão.
  function modeloParaEnviar(explicito) {
    if (state.modelos.length >= 2) return explicito || modeloAtual() || "";
    if (state.modelos.length === 1 && state.modelos[0].id) return state.modelos[0].id;
    return null;
  }
  function modeloAtual() {
    if (state.modelos.some(function (m) { return m.id === state.pref.modelo && !bloqueado(m); })) return state.pref.modelo;
    // Sem escolha salva: o padrão marcado na lista; sem ele, nenhum (a função usa o padrão do servidor).
    var p = state.modelos.filter(function (m) { return m.padrao; })[0];
    return p ? p.id : null;
  }
  function descricaoModelo(m) { return (EN && m.descricao_en) || m.descricao || ""; }
  // Linha curta do cartão: para os modelos com marca, um resumo de quando usar; senão, a descrição do servidor.
  var RESUMOS = {
    flash: ["Respostas rápidas para o dia a dia.", "Fast answers for everyday tasks."],
    heavy: ["Pensa antes de responder. Ideal para tarefas complexas.", "Thinks before answering. Best for complex tasks."],
    thunderbolt: ["Ultra rápido e sem censura. Exclusivo para assinantes.", "Ultra fast and uncensored. Subscribers only."],
    escudo: ["Segurança, código e análise técnica. Pacote Cybersecurity Max.", "Security, code and technical analysis. Cybersecurity Max package."],
    kimi: ["O mais poderoso e o mais caro. 50 perguntas por dia.", "The most powerful and the most expensive. 50 questions a day."]
  };
  function atualizarRestantesKimi(restantes, saldo) {
    state.modelos.forEach(function (m) {
      if (m.id !== "trustio-kimi") return;
      m.restantes = restantes;
      if (typeof saldo === "number") m.saldo_pacote = saldo;
    });
    renderModeloBar();
  }
  function resumoModelo(m, ic) {
    if (m && m.id === "trustio-kimi-uncensored") {
      return descricaoModelo(m) || T("Premium sem censura para assinantes: até 50 mensagens por dia.", "Uncensored premium for subscribers: up to 50 messages a day.");
    }
    if (ic && RESUMOS[ic]) return T(RESUMOS[ic][0], RESUMOS[ic][1]);
    return descricaoModelo(m) || (m.id ? "" : T("O modelo padrão do servidor.", "The server's default model."));
  }
  function renderModeloBar() {
    var bar = $("[data-modelo-bar]"), box = $("[data-modelo-opcoes]");
    if (!bar || !box) return;
    if (state.modelos.length < 2) { bar.hidden = true; return; }
    var atual = modeloAtual() || "";
    // Lista sem padrão marcado: a opção "padrão" fica sempre, para a pessoa poder voltar a ela daqui.
    var temPadrao = state.modelos.some(function (m) { return m.padrao; });
    var opcoes = (temPadrao ? [] : [{ id: "", rotulo: T("Trustio (padrão)", "Trustio (default)") }]).concat(state.modelos);
    box.innerHTML = "";
    opcoes.forEach(function (m, i) {
      // Cartão: marca, nome curto (sem o "Trustio"), uma linha sobre quando usar e o indicador.
      // Só para assinantes, no teste: link para os planos no lugar da opção.
      var trancado = bloqueado(m);
      var lab = document.createElement(trancado ? "a" : "label");
      lab.className = "modelo-card" + (m.id === atual ? " is-on" : "") + (trancado ? " is-locked" : "");
      var inp = document.createElement("input");
      if (trancado) {
        lab.href = m.pacote ? LINK_PACOTE_GLM : "../planos.html";
        lab.setAttribute("aria-label", m.rotulo + (m.pacote ? T(" (exclusivo do pacote Cybersecurity Max)", " (Cybersecurity Max package only)") : T(" (exclusivo para assinantes)", " (subscribers only)")));
      } else {
        inp.type = "radio"; inp.name = "modelo-rapido"; inp.value = m.id; inp.checked = m.id === atual;
        inp.setAttribute("aria-label", m.rotulo);
        lab.appendChild(inp);
      }
      var ic = iconeDoModelo(m.id);
      var tile = document.createElement("span"); tile.className = "modelo-ico";
      var img = document.createElement("img"); img.alt = ""; img.width = 26; img.height = 26;
      img.src = ASSETS + (ic ? "modelos/" + ic + ".svg" : "trustio-mark.svg");
      tile.appendChild(img); lab.appendChild(tile);
      var txt = document.createElement("span"); txt.className = "modelo-txt";
      var nome = document.createElement("b"); nome.className = "modelo-nome"; nome.textContent = m.rotulo.replace(/^Trustio\s+/, "");
      var desc = document.createElement("small"); desc.id = "modelo-desc-" + i; desc.textContent = resumoModelo(m, ic);
      if (trancado) desc.textContent = m.pacote ? T("Exclusivo do pacote Cybersecurity Max. Veja o pacote.", "Cybersecurity Max package only. See the package.") : T("Exclusivo para assinantes. Veja os planos.", "Subscribers only. See the plans.");
      else inp.setAttribute("aria-describedby", desc.id);
      txt.appendChild(nome); txt.appendChild(desc); lab.appendChild(txt);
      if (trancado) {
        var selo = document.createElement("span"); selo.className = "modelo-selo"; selo.textContent = m.pacote ? "Max" : T("Assinantes", "Subscribers");
        lab.appendChild(selo);
      } else if (m.mais_poderoso || m.mais_caro) {
        var topo = document.createElement("span");
        topo.className = "modelo-selo modelo-selo-topo";
        topo.textContent = T("O mais poderoso", "Most powerful");
        lab.appendChild(topo);
      }
      if (!trancado && typeof m.restantes === "number") {
        var resto = document.createElement("span");
        resto.className = "modelo-restantes";
        resto.textContent = String(m.restantes);
        resto.title = T(m.restantes + " perguntas restantes no Kimi, entre o dia e os pacotes", m.restantes + " Kimi questions left, daily allowance plus packs");
        lab.appendChild(resto);
      }
      var radio = document.createElement("span"); radio.className = "modelo-radio"; radio.setAttribute("aria-hidden", "true");
      lab.appendChild(radio);
      box.appendChild(lab);
    });
    bar.hidden = false;
  }
  function salvarPrefs(mudancas) {
    var linha = Object.assign({ user_id: state.user.id }, mudancas);
    return sb.from("preferencias_usuario").upsert(linha, { onConflict: "user_id" }).then(function (r) {
      if (r.error) throw r.error;
      Object.assign(state.pref, mudancas);
      aplicarPrefsLocais();
    });
  }

  // Foto: baixada com a sessão (o bucket é privado) e mostrada por blob: URL, que a CSP aceita.
  function carregarAvatar() {
    return sb.storage.from("avatares").download(caminhoDaFoto(state.pref.avatar_em)).then(function (r) {
      if (r.error || !r.data) return;
      trocarAvatarUrl(URL.createObjectURL(r.data));
    }).catch(function () { /* sem foto: ficam as iniciais */ });
  }
  function trocarAvatarUrl(url) {
    if (state.avatarUrl) URL.revokeObjectURL(state.avatarUrl);
    state.avatarUrl = url;
    pintarTodosAvatares();
  }
  function nomeAtual() {
    var meta = (state.user && state.user.user_metadata) || {};
    return (state.lead && state.lead.nome) || meta.nome || (state.user && state.user.email) || "";
  }
  function pintarAvatar(el, nome) {
    if (!el) return;
    el.textContent = "";
    if (state.avatarUrl) {
      var img = document.createElement("img");
      img.src = state.avatarUrl; img.alt = ""; img.decoding = "async";
      el.appendChild(img); el.classList.add("tem-foto");
    } else {
      el.textContent = initials(nome || nomeAtual(), state.user && state.user.email);
      el.classList.remove("tem-foto");
    }
  }
  function pintarAvatarMensagem(el) {
    if (state.avatarUrl) pintarAvatar(el); else { el.textContent = T("VC", "YOU"); el.classList.remove("tem-foto"); }
  }
  function pintarTodosAvatares() {
    pintarAvatar($("[data-me-av]"));
    pintarAvatar($("[data-conta-av]"));
    document.querySelectorAll(".msg-user .msg-av").forEach(pintarAvatarMensagem);
    // Segue o registro, não a imagem carregada: com registro e arquivo sumido, ainda dá para limpar.
    $("[data-foto-remover]").hidden = !state.pref.avatar_em;
  }

  // Recorta no centro, reduz para 256 px e grava em JPEG (~20 KB), sem metadados da câmera.
  function prepararFoto(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var lado = Math.min(img.naturalWidth, img.naturalHeight), alvo = 256;
        var c = document.createElement("canvas"); c.width = alvo; c.height = alvo;
        var ctx = c.getContext("2d");
        ctx.drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, alvo, alvo);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? resolve(b) : reject(new Error("canvas")); }, "image/jpeg", 0.86);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("imagem_invalida")); };
      img.src = url;
    });
  }
  var fotoFile = $("[data-foto-file]"), fotoStatus = $("[data-foto-status]");
  $("[data-foto-trocar]").addEventListener("click", function () { if (!fotoOcupada) fotoFile.click(); });
  fotoFile.addEventListener("change", function () {
    var f = fotoFile.files && fotoFile.files[0]; fotoFile.value = "";
    if (!f) return;
    if (!/^image\/(png|jpe?g|webp)$/i.test(f.type)) { fotoStatus.textContent = T("Use uma foto JPG, PNG ou WebP.", "Use a JPG, PNG or WebP photo."); return; }
    if (f.size > 15 * 1024 * 1024) { fotoStatus.textContent = T("Foto grande demais (máximo 15 MB).", "Photo too large (15 MB max)."); return; }
    if (fotoOcupada) return;
    ocuparFoto(true);
    fotoStatus.textContent = T("Enviando…", "Uploading…");
    var agora = new Date().toISOString(), novo;
    prepararFoto(f).then(function (blob) {
      novo = caminhoDaFoto(agora);
      return sb.storage.from("avatares").upload(novo, blob, { upsert: true, contentType: "image/jpeg", cacheControl: "3600" }).then(function (r) {
        if (r.error) throw r.error;
        return salvarPrefs({ avatar_em: agora }).then(function () {
          trocarAvatarUrl(URL.createObjectURL(blob));
          // A anterior só sai agora, com a nova já registrada, e ainda dentro da trava: nenhuma
          // outra troca começa antes de a limpeza terminar. Se ela falhar, a próxima troca ou
          // remoção limpa (a pasta inteira é conferida), e a foto nova continua valendo.
          return limparPastaDeFotos(novo).catch(function (err) { console.error("limpeza_fotos", err); });
        }, function (err) {
          // A marca não gravou: sai só o arquivo novo, e a foto anterior continua valendo.
          return sb.storage.from("avatares").remove([novo]).then(function () { throw err; }, function () { throw err; });
        });
      });
    }).then(function () { fotoStatus.textContent = T("Foto atualizada.", "Photo updated."); })
      .catch(function (err) { console.error("foto", err); fotoStatus.textContent = T("Não foi possível enviar a foto. Tente de novo.", "We couldn't upload the photo. Try again."); })
      .then(function () { ocuparFoto(false); });
  });
  $("[data-foto-remover]").addEventListener("click", function () {
    if (!state.pref.avatar_em || fotoOcupada) return;
    ocuparFoto(true);
    fotoStatus.textContent = T("Removendo…", "Removing…");
    // Primeiro saem os arquivos; o registro só é limpo com a pasta vazia. Se algo falhar no
    // caminho, o registro fica e o botão Remover continua lá para tentar de novo.
    limparPastaDeFotos(null).then(function () {
      // Os arquivos já saíram (era o pedido): a tela deixa de mostrar a foto na hora.
      if (state.avatarUrl) URL.revokeObjectURL(state.avatarUrl);
      state.avatarUrl = null; pintarTodosAvatares();
      return salvarPrefs({ avatar_em: null }).then(function () {
        pintarTodosAvatares();
        fotoStatus.textContent = T("Foto removida.", "Photo removed.");
      }, function () {
        // Só o registro ficou para trás: o botão Remover continua para concluir.
        fotoStatus.textContent = T("A foto foi apagada, mas o registro não atualizou. Clique em Remover de novo para concluir.", "The photo was deleted, but the record didn't update. Click Remove again to finish.");
      });
    }).catch(function () { fotoStatus.textContent = T("Não foi possível remover agora. Tente de novo.", "We couldn't remove it right now. Try again."); })
      .then(function () { ocuparFoto(false); });
  });

  // Exportar em Markdown: uma conversa (menu ⋯ ou botão do topo) ou todas (Minha conta).
  function baixarArquivo(nome, texto) {
    var url = URL.createObjectURL(new Blob([texto], { type: "text/markdown;charset=utf-8" }));
    var a = document.createElement("a"); a.href = url; a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function conversaEmMarkdown(c, msgs) {
    var linhas = ["# " + (c.title || T("Conversa", "Conversation")), "", "_" + fmtDate(c.created_at) + "_", ""];
    msgs.forEach(function (m) {
      linhas.push("**" + (m.role === "user" ? T("Você", "You") : "Trustio") + "** · " + fmtDate(m.created_at), "", String(m.content || "").trim(), "", "---", "");
    });
    return linhas.join("\n");
  }
  // Busca em páginas de 500: a API do banco corta respostas grandes, e um arquivo exportado
  // não pode sair faltando pedaço sem aviso.
  var PAGINA = 500;
  function emPaginas(consulta) {
    var tudo = [];
    function pagina(de) {
      return consulta().range(de, de + PAGINA - 1).then(function (r) {
        if (r.error) throw r.error;
        var linhas = r.data || [];
        tudo = tudo.concat(linhas);
        return linhas.length < PAGINA ? tudo : pagina(de + PAGINA);
      });
    }
    return pagina(0);
  }
  function mensagensDe(id) {
    return emPaginas(function () {
      return sb.from("messages").select("role,content,created_at").eq("conversation_id", id).order("created_at", { ascending: true }).order("id", { ascending: true });
    });
  }
  // Todas as conversas da conta direto do banco (a barra lateral carrega só as 100 mais recentes).
  function todasAsConversas() {
    return emPaginas(function () {
      return sb.from("conversations").select("id,title,created_at").eq("user_id", state.user.id).order("created_at", { ascending: true }).order("id", { ascending: true });
    });
  }
  function totalDeConversas() {
    return sb.from("conversations").select("id", { count: "exact", head: true }).eq("user_id", state.user.id)
      .then(function (r) { if (r.error) throw r.error; return r.count || 0; });
  }
  function baixarConversas(lista, aoProgresso) {
    var partes = [], i = 0;
    function proxima() {
      if (i >= lista.length) return Promise.resolve();
      var c = lista[i++];
      if (aoProgresso) aoProgresso(i, lista.length);
      return mensagensDe(c.id).then(function (msgs) { partes.push(conversaEmMarkdown(c, msgs)); return proxima(); });
    }
    return proxima().then(function () {
      var dia = new Date().toISOString().slice(0, 10);
      var nome = lista.length === 1
        ? "trustio-" + (normalizar(lista[0].title).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "conversa") + ".md"
        : "trustio-conversas-" + dia + ".md";
      baixarArquivo(nome, partes.join("\n\n"));
      return true;
    }).catch(function () { showNotice(T("Não foi possível baixar agora. Tente de novo.", "We couldn't download it right now. Try again.")); return false; });
  }

  // ---- o painel
  var conta = $("[data-conta]");
  var abas = Array.prototype.slice.call(conta.querySelectorAll("[data-tab]"));
  function mostrarAba(nome, focar) {
    abas.forEach(function (b) {
      var ativa = b.dataset.tab === nome;
      b.setAttribute("aria-selected", ativa ? "true" : "false");
      b.tabIndex = ativa ? 0 : -1;
      if (ativa && focar) b.focus();
      if (ativa && conta.open) b.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
    conta.querySelectorAll("[data-painel]").forEach(function (p) { p.hidden = p.dataset.painel !== nome; });
  }
  abas.forEach(function (b, i) {
    b.addEventListener("click", function () { mostrarAba(b.dataset.tab); });
    b.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      var alvo = d ? (i + d + abas.length) % abas.length : e.key === "Home" ? 0 : e.key === "End" ? abas.length - 1 : -1;
      if (alvo < 0) return;
      e.preventDefault();
      mostrarAba(abas[alvo].dataset.tab, true);
    });
  });

  function preencherConta() {
    var l = state.lead || {};
    $("#conta-nome").value = nomeAtual() === state.user.email ? "" : nomeAtual();
    $("#conta-tel").value = fmtPhone(l.telefone || "");
    var telTravado = l.status === "assinante" || (!!l.telefone && !!l.pago_agentio_ate && (l.pago_agentio_ate === "infinity" || Date.parse(l.pago_agentio_ate) > Date.now()));
    $("#conta-tel").disabled = telTravado; $("[data-tel-travado]").hidden = !telTravado;
    $("#conta-email").value = state.user.email || "";
    $("[data-conta-plano]").textContent = $("[data-me-plan]").textContent;
    $("[data-conta-uso]").textContent = semCota() || !state.trialDias
      ? T("Uso justo, sem contar perguntas.", "Fair use, no question count.")
      : textoDoTeste() + T(", sem limite de perguntas.", ", no question limit.");
    // Preferências
    var f = $("[data-pref-form]");
    f.querySelectorAll("input[name=estilo]").forEach(function (r) { r.checked = r.value === (state.pref.estilo || "equilibrado"); });
    f.instrucoes.value = state.pref.instrucoes || "";
    $("[data-instr-conta]").textContent = f.instrucoes.value.length;
    var sel = $("[data-modelo-select]");
    sel.innerHTML = "";
    // Lista com um modelo marcado como padrão (vinda do servidor): sem a opção vazia, já mostra qual vale.
    var temPadrao = state.modelos.some(function (m) { return m.padrao; });
    if (!temPadrao) {
      var padrao = document.createElement("option"); padrao.value = ""; padrao.textContent = T("Trustio (padrão)", "Trustio (default)");
      sel.appendChild(padrao);
    }
    state.modelos.forEach(function (m) {
      var d = descricaoModelo(m);
      var o = document.createElement("option"); o.value = m.id;
      var extra = (m.mais_poderoso ? T(" · o mais poderoso", " · most powerful") : "") + (typeof m.restantes === "number" ? T(" · " + m.restantes + " restantes", " · " + m.restantes + " left") : "");
      o.textContent = m.rotulo + extra + (d ? " · " + d : "");
      if (bloqueado(m)) { o.disabled = true; o.textContent = m.rotulo + (m.pacote ? T(" · pacote Cybersecurity Max", " · Cybersecurity Max package") : T(" · só assinantes", " · subscribers only")); }
      sel.appendChild(o);
    });
    sel.value = temPadrao ? modeloAtual() : state.modelos.some(function (m) { return m.id === state.pref.modelo && !bloqueado(m); }) ? state.pref.modelo : "";
    sel.disabled = !state.modelos.length;
    $("[data-modelo-dica]").textContent = state.modelos.length
      ? T("O modelo escolhido vale para as próximas mensagens, em todas as conversas.", "The model you pick applies to your next messages, in every conversation.")
      : T("Por enquanto há um modelo disponível. Quando houver outros, eles aparecem aqui.", "For now there is one model available. When there are others, they'll show up here.");
    // Escuro é o padrão; Automático (pelo horário) só quando a pessoa escolheu aqui.
    var tema = window.TrustioTema ? (window.TrustioTema.modo() === "automatico" ? "auto" : window.TrustioTema.atual()) : "dark";
    f.querySelectorAll("input[name=tema]").forEach(function (r) { r.checked = r.value === tema; });
    f.querySelectorAll("input[name=fonte]").forEach(function (r) { r.checked = r.value === (state.pref.fonte || "normal"); });
    f.enter_envia.checked = state.pref.enter_envia !== false;
    // Conversas
    function mostrarTotal(n) {
      $("[data-conv-total]").textContent = n === 0 ? T("Nenhuma conversa salva ainda.", "No saved conversations yet.")
        : EN ? n + (n === 1 ? " conversation" : " conversations") + " saved in your account."
        : n + (n === 1 ? " conversa salva" : " conversas salvas") + " na sua conta.";
      $("[data-baixar-todas]").disabled = n === 0; $("[data-apagar-todas]").disabled = n === 0;
    }
    mostrarTotal(state.conversations.length);
    // A barra lateral traz até 100; o número certo vem do banco.
    // Só vale se a lista ainda estiver cheia quando a contagem chegar (um "Apagar tudo" no meio
    // não pode ser desfeito na tela por um número antigo).
    if (state.conversations.length >= 100) totalDeConversas().then(function (n) { if (state.conversations.length >= 100) mostrarTotal(n); }).catch(function () { /* fica o da lista */ });
    conta.querySelectorAll(".conta-status").forEach(function (x) { x.textContent = ""; });
    pintarTodosAvatares();
  }

  function abrirConta() {
    if (!state.user) return;
    preencherConta();
    mostrarAba("perfil");
    closeSide();
    conta.showModal();
  }
  // O cartão do usuário e o link "Minha conta" no rodapé da barra lateral.
  document.querySelectorAll("[data-conta-open]").forEach(function (b) { b.addEventListener("click", abrirConta); });
  $("[data-conta-fechar]").addEventListener("click", function () { conta.close(); });
  // Clique fora do cartão (no fundo escurecido) fecha.
  conta.addEventListener("click", function (e) { if (e.target === conta) conta.close(); });

  $("[data-perfil-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var st = $("[data-perfil-status]"), nome = $("#conta-nome").value.trim().slice(0, 80);
    if (!nome) { st.textContent = T("Digite seu nome.", "Enter your name."); return; }
    var mudancas = { nome: nome };
    if (!$("#conta-tel").disabled) mudancas.telefone = $("#conta-tel").value.trim() || null;
    st.textContent = T("Salvando…", "Saving…");
    // Nome no cadastro (o que a equipe vê) e no perfil do login.
    sb.from("crm_leads").update(mudancas).eq("user_id", state.user.id).then(function (r) {
      if (r.error) throw r.error;
      if (state.lead) Object.assign(state.lead, mudancas);
      return sb.auth.updateUser({ data: { nome: nome } });
    }).then(function (r) {
      if (r && r.error) throw r.error;
      if (r && r.data && r.data.user) state.user = r.data.user;
      renderMe(); pintarTodosAvatares();
      st.textContent = T("Perfil salvo.", "Profile saved.");
    }).catch(function () { st.textContent = T("Não foi possível salvar agora. Tente de novo.", "We couldn't save right now. Try again."); });
  });

  var modeloOpcoes = $("[data-modelo-opcoes]"), filaModelo = Promise.resolve();
  if (modeloOpcoes) modeloOpcoes.addEventListener("change", function (e) {
    if (!e.target || e.target.name !== "modelo-rapido") return;
    state.pref.modelo = e.target.value || null;
    renderModeloBar();
    var marcado = modeloOpcoes.querySelector("input:checked");
    if (marcado) marcado.focus();
    // Já vale no próximo envio; salvar é para lembrar nas próximas visitas e em outros aparelhos.
    // Em fila, uma gravação por vez e sempre com a escolha mais recente: trocas rápidas não
    // gravam fora de ordem nem devolvem o seletor a uma escolha anterior.
    filaModelo = filaModelo.then(function () {
      return sb.from("preferencias_usuario").upsert({ user_id: state.user.id, modelo: state.pref.modelo }, { onConflict: "user_id" });
    }).catch(function () { /* sem salvar, a escolha vale nesta aba */ });
  });
  var prefForm = $("[data-pref-form]");
  prefForm.instrucoes.addEventListener("input", function () { $("[data-instr-conta]").textContent = prefForm.instrucoes.value.length; });
  // Tema e tamanho do texto mudam na hora; o resto vale ao salvar.
  prefForm.querySelectorAll("input[name=tema]").forEach(function (r) {
    r.addEventListener("change", function () {
      if (!r.checked) return;
      if (r.value === "auto") { if (window.TrustioTema) pintarTema(window.TrustioTema.automatico()); }
      else applyTheme(r.value, true);
    });
  });
  prefForm.querySelectorAll("input[name=fonte]").forEach(function (r) { r.addEventListener("change", function () { if (r.checked) shell.dataset.fonte = r.value; }); });
  prefForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var st = $("[data-pref-status]");
    var escolhido = prefForm.querySelector("input[name=estilo]:checked");
    var fonte = prefForm.querySelector("input[name=fonte]:checked");
    st.textContent = T("Salvando…", "Saving…");
    salvarPrefs({
      estilo: escolhido ? escolhido.value : "equilibrado",
      instrucoes: prefForm.instrucoes.value.trim().slice(0, 1500),
      modelo: prefForm.modelo.value || null,
      fonte: fonte ? fonte.value : "normal",
      enter_envia: prefForm.enter_envia.checked
    }).then(function () { st.textContent = T("Preferências salvas. Valem a partir da próxima mensagem.", "Preferences saved. They apply from your next message."); })
      .catch(function () { st.textContent = T("Não foi possível salvar agora. Tente de novo.", "We couldn't save right now. Try again."); });
  });

  $("[data-baixar-todas]").addEventListener("click", function () {
    var st = $("[data-conv-status]"), b = this;
    b.disabled = true;
    st.textContent = T("Preparando…", "Preparing…");
    todasAsConversas().then(function (lista) {
      return baixarConversas(lista, function (i, n) { st.textContent = T("Preparando ", "Preparing ") + i + "/" + n + "…"; });
    }).then(function (ok) {
      st.textContent = ok ? T("Arquivo pronto.", "File ready.") : T("Não foi possível baixar agora. Tente de novo.", "We couldn't download it right now. Try again.");
    }).catch(function () { st.textContent = T("Não foi possível baixar agora. Tente de novo.", "We couldn't download it right now. Try again."); })
      .then(function () { b.disabled = false; });
  });
  $("[data-apagar-todas]").addEventListener("click", function () {
    if (state.sending) return;
    var st = $("[data-conv-status]");
    // A contagem vem do banco, não da barra lateral: é o que a exclusão vai apagar de fato.
    totalDeConversas().then(function (n) {
      if (!n) { st.textContent = T("Nenhuma conversa para apagar.", "No conversations to delete."); return null; }
      if (!confirm(EN ? "Delete all " + n + " conversations? This can't be undone." : "Apagar as " + n + " conversas? Isso não pode ser desfeito.")) return null;
      st.textContent = T("Apagando…", "Deleting…");
      return sb.from("conversations").delete().eq("user_id", state.user.id);
    }).then(function (r) {
      if (r === null) return;
      if (r.error) throw r.error;
      state.conversations = []; resetThread(); preencherConta();
      st.textContent = T("Todas as conversas foram apagadas.", "All conversations were deleted.");
    }).catch(function () { st.textContent = T("Não foi possível apagar agora. Tente de novo.", "We couldn't delete them right now. Try again."); });
  });

  $("[data-senha-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var st = $("[data-senha-status]"), a = $("#conta-senha").value, b = $("#conta-senha2").value;
    if (a.length < 8) { st.textContent = T("A senha precisa de pelo menos 8 caracteres.", "The password needs at least 8 characters."); return; }
    if (a !== b) { st.textContent = T("As duas senhas não são iguais.", "The two passwords don't match."); return; }
    st.textContent = T("Salvando…", "Saving…");
    sb.auth.updateUser({ password: a }).then(function (r) {
      if (r.error) throw r.error;
      $("#conta-senha").value = ""; $("#conta-senha2").value = "";
      st.textContent = T("Senha trocada.", "Password changed.");
    }).catch(function (err) {
      var m = String((err && err.message) || "");
      st.textContent = /different from the old|same/i.test(m) ? T("A nova senha precisa ser diferente da atual.", "The new password must differ from the current one.")
        : /weak|short|characters/i.test(m) ? T("Senha fraca demais. Use letras, números e mais caracteres.", "Password too weak. Use letters, numbers and more characters.")
        : T("Não foi possível trocar agora. Tente de novo.", "We couldn't change it right now. Try again.");
    });
  });
  $("[data-sair-outros]").addEventListener("click", function () {
    var st = $("[data-seg-status]");
    st.textContent = T("Encerrando…", "Signing out…");
    sb.auth.signOut({ scope: "others" }).then(function (r) {
      if (r && r.error) throw r.error;
      st.textContent = T("Pronto: os outros aparelhos foram desconectados.", "Done: your other devices were signed out.");
    }).catch(function () { st.textContent = T("Não foi possível agora. Tente de novo.", "That didn't work right now. Try again."); });
  });

  // Tema (mesma chave do site).
  var toggle = $(".theme-toggle");
  // Barra do navegador no celular na cor do fundo do chat (cinza-escuro ou claro).
  var themeColor = document.querySelector('meta[name="theme-color"]');
  function paintThemeColor(t) { if (themeColor) themeColor.setAttribute("content", t === "light" ? "#f4f6fa" : "#05070b"); }
  function pintarTema(t) {
    if (t === "light") document.documentElement.setAttribute("data-theme", "light"); else document.documentElement.removeAttribute("data-theme");
    paintThemeColor(t);
    toggle.setAttribute("aria-pressed", t === "light" ? "true" : "false");
  }
  // Botão de tema e Minha conta: a escolha fica guardada até a pessoa trocar.
  function applyTheme(t, fixo) {
    pintarTema(t);
    if (window.TrustioTema) window.TrustioTema.escolher(t, fixo);
    else try { localStorage.setItem("trustio-theme", t); } catch (e) { /* sem storage */ }
  }
  toggle.addEventListener("click", function () { applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light"); });
  // Troca de horário (05:00 claro, 19:01 escuro) com o chat aberto, só no modo Automático.
  document.addEventListener("trustio:tema", function (e) { pintarTema(e.detail); });
  toggle.setAttribute("aria-pressed", document.documentElement.getAttribute("data-theme") === "light" ? "true" : "false");
  paintThemeColor(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");

  // Voz (assets/voz.js): microfone, "Ouvir" nas respostas e conversa por voz (estes dois, só assinantes).
  if (window.TrustioVoz) window.TrustioVoz.iniciar({
    sb: sb, CFG: CFG, T: T, EN: EN, input: input, semCota: semCota, showNotice: showNotice,
    adicionarArquivos: adicionarArquivos, enviar: send, ocupado: function () { return !!state.sending; },
    planosUrl: "../planos.html#pessoal"
  });

  if (window.TrustioVozTempoReal) window.TrustioVozTempoReal.iniciar({
    sb: sb, T: T, EN: EN, showNotice: showNotice, planosUrl: "../planos.html#pessoal"
  });

  boot();
})();
