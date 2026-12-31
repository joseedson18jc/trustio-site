/* Trustio Academy: formulários, quiz, certificado e estados da aula. */
(function () {
  const CERTS = {
    "TR-EXEMPLO-IA-PRIVADA-001": {
      status: "valido",
      curso: "IA privada na prática",
      nome: "Aluno Exemplo",
      emitido: "2026-12-01"
    },
    "TR-EXEMPLO-ESCRITORIOS-001": {
      status: "valido",
      curso: "IA para escritórios e profissionais liberais",
      nome: "Aluna Exemplo",
      emitido: "2026-12-01"
    },
    "TR-EXEMPLO-REVOGADO-000": {
      status: "revogado",
      curso: "IA privada na prática",
      nome: "Registro Exemplo",
      emitido: "2026-11-01"
    }
  };

  function codigoDaUrl() {
    const params = new URLSearchParams(location.search);
    if (params.get("codigo")) return params.get("codigo").trim();
    const m = location.pathname.match(/\/academy\/certificado\/([^/]+)\/?$/);
    return m ? decodeURIComponent(m[1]) : "";
  }

  function mostrarCertificado(codigo) {
    const out = document.getElementById("cert-resultado");
    if (!out) return;
    const chave = (codigo || "").trim().toUpperCase();
    out.hidden = false;
    if (!chave) {
      out.innerHTML = "<p class=\"state-empty\"><b>Nenhum código informado.</b></p><p>Digite o código do certificado ou use um dos códigos de exemplo abaixo.</p>";
      return;
    }
    const item = CERTS[chave];
    if (!item) {
      out.innerHTML = "<p class=\"cert-bad state-error\"><b>Código não encontrado.</b></p><p>Este validador usa uma base local de exemplo. Um código real só existirá quando a emissão estiver ligada.</p>";
      return;
    }
    if (item.status !== "valido") {
      out.innerHTML = "<p class=\"cert-bad state-error\"><b>Certificado não válido.</b></p><p>Código " + chave + " · " + item.curso + " · registro de exemplo marcado como " + item.status + ".</p>";
      return;
    }
    out.innerHTML = "<p class=\"cert-ok\"><b>Certificado de exemplo válido.</b></p><p>" + item.nome + " · " + item.curso + " · emitido em " + item.emitido + ".</p><p>Isto é um certificado de curso livre. Não é reconhecido pelo MEC.</p><p class=\"ex-tag\">exemplo / placeholder</p>";
  }

  const formCert = document.getElementById("form-certificado");
  if (formCert) {
    const inicial = codigoDaUrl();
    const campo = formCert.querySelector("[name=codigo]");
    if (inicial && campo) campo.value = inicial;
    if (inicial) mostrarCertificado(inicial);
    formCert.addEventListener("submit", function (e) {
      e.preventDefault();
      mostrarCertificado(campo.value);
    });
  }

  function ligarFormulario(id, mensagem) {
    const form = document.getElementById(id);
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const status = form.querySelector(".form-status");
      if (status) status.textContent = mensagem;
    });
  }

  ligarFormulario(
    "form-ebook-gratis",
    "Interface pronta. TODO: o envio do e-book ainda não tem backend. Nenhum e-mail foi gravado."
  );
  ligarFormulario(
    "form-empresas",
    "Interface pronta. TODO: o pedido de orçamento ainda não tem backend. Nada foi enviado."
  );

  document.querySelectorAll("[data-pagamento]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      const alvo = document.getElementById("pagamento-em-breve");
      if (alvo) alvo.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  const quiz = document.getElementById("quiz-curso");
  if (quiz) {
    quiz.addEventListener("submit", function (e) {
      e.preventDefault();
      const blocos = [...quiz.querySelectorAll("fieldset")];
      let acertos = 0;
      let incompleto = false;
      blocos.forEach(function (bloco) {
        const marcado = bloco.querySelector("input:checked");
        if (!marcado) incompleto = true;
        else if (marcado.value === bloco.getAttribute("data-certa")) acertos += 1;
      });
      const out = document.getElementById("quiz-resultado");
      if (!out) return;
      out.hidden = false;
      if (incompleto) {
        out.innerHTML = "<p>Responda as 10 questões antes de enviar.</p>";
        return;
      }
      const minimo = Number(quiz.getAttribute("data-minimo") || "7");
      const curso = quiz.getAttribute("data-curso") || "Curso";
      if (acertos >= minimo) {
        const codigo = "TR-PILOTO-" + Math.random().toString(36).slice(2, 8).toUpperCase();
        out.innerHTML = "<p class=\"cert-ok\"><b>Aprovado no piloto: " + acertos + " de " + blocos.length + ".</b></p><p>No fluxo final, esta aprovação emite o certificado de curso livre de " + curso + ". Código local de demonstração: <b>" + codigo + "</b>. Ele ainda não entra na base de validação.</p><p>Certificado de curso livre. Não reconhecido pelo MEC.</p>";
      } else {
        out.innerHTML = "<p class=\"cert-bad\"><b>Ainda não: " + acertos + " de " + blocos.length + ".</b></p><p>É preciso acertar pelo menos " + minimo + " questões para emitir o certificado. Revise as aulas e tente de novo.</p>";
      }
    });
  }

  const audio = document.querySelector("[data-aula-audio]");
  if (audio) {
    const aviso = document.getElementById("audio-estado");
    audio.addEventListener("error", function () {
      if (aviso) aviso.textContent = "O áudio desta aula ainda não foi publicado. O roteiro abaixo é o texto para a gravação.";
    });
  }
})();
