/* pergunta.js — leva a pergunta digitada na página inicial até a caixa do chat.
   Fica só neste navegador (localStorage), vale 24 horas e nunca vai para o endereço da página.
   No chat ela entra como rascunho: quem envia é a pessoa. O chat apaga a cópia no envio. */
(function () {
  "use strict";
  var CHAVE = "trustio-pergunta", VALIDADE_MS = 24 * 60 * 60 * 1000, MAXIMO = 2000;

  function apagar() { try { localStorage.removeItem(CHAVE); } catch (e) { /* sem armazenamento */ } }

  // Devolve true só se a pergunta ficou mesmo guardada (janela anônima pode recusar).
  function guardar(texto) {
    var t = String(texto || "").trim().slice(0, MAXIMO);
    if (!t) return false;
    try { localStorage.setItem(CHAVE, JSON.stringify({ t: t, em: Date.now() })); return true; } catch (e) { return false; }
  }

  function ler() {
    var bruto = null, d = null;
    try { bruto = localStorage.getItem(CHAVE); } catch (e) { return ""; }
    if (!bruto) return "";
    try { d = JSON.parse(bruto); } catch (e) { /* valor estragado: apaga abaixo */ }
    var idade = d && typeof d.em === "number" ? Date.now() - d.em : -1;
    if (!d || typeof d.t !== "string" || !d.t.trim() || idade < 0 || idade > VALIDADE_MS) { apagar(); return ""; }
    return d.t.slice(0, MAXIMO);
  }

  window.TRUSTIO_PERGUNTA = Object.freeze({ guardar: guardar, ler: ler, apagar: apagar });

  // Cadastro e login: avisa que a pergunta está guardada, sem mostrar o texto (a tela pode ser de outra pessoa).
  var aviso = document.querySelector("[data-pergunta-guardada]");
  if (aviso && ler()) {
    aviso.hidden = false;
    aviso.querySelector("[data-pergunta-apagar]").addEventListener("click", function () {
      apagar();
      aviso.hidden = true;
      var campo = document.querySelector(".conta-card input[type=email]");
      if (campo) campo.focus();
    });
  }
})();
