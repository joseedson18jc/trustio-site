// Trustio Afiliados: simulador de comissão e cadastro (POST api.trustio.com.br/afiliados). CSP: sem scripts inline.
(function () {
  "use strict";

  const COMMISSION_ANNUAL = 200;
  const COMMISSION_MONTHLY = 79;
  const COMMISSION_B2B = 500;
  const MONTHS_PER_YEAR = 12;
  const MONTHLY_CAP = 25000;
  const ANNUAL_CAP = 300000;
  const API_URL = "https://api.trustio.com.br/afiliados";
  const EN = /^en\b/i.test(document.documentElement.lang);
  const T = (pt, en) => (EN ? en : pt);
  const ERRORS = EN ? {
    cpf_invalido: "Invalid CPF. Check the numbers.",
    cpf_em_uso: "This CPF is already registered with another email. Write to contato@trustio.com.br.",
    email_invalido: "Invalid email.",
    email_nao_enviado: "Sign-up saved, but the confirmation email did not go out. Try again in a moment.",
    whatsapp_invalido: "Invalid WhatsApp. Use +55, area code and number, e.g. +55 (11) 98765-4321.",
    padrao: "We could not finish this now. Try again in a moment or write to contato@trustio.com.br.",
  } : {
    cpf_invalido: "CPF inválido. Confira os números.",
    cpf_em_uso: "Este CPF já está cadastrado com outro e-mail. Fale com contato@trustio.com.br.",
    email_invalido: "E-mail inválido.",
    email_nao_enviado: "Cadastro salvo, mas o e-mail de confirmação não saiu. Tente de novo em instantes.",
    whatsapp_invalido: "WhatsApp inválido. Use +55, DDD e número, ex.: +55 (11) 98765-4321.",
    padrao: "Não foi possível concluir agora. Tente de novo em instantes ou escreva para contato@trustio.com.br.",
  };
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const brl = (value) => "R$ " + Math.round(value).toLocaleString("pt-BR");
  const plural = (count, singular, many) => count + " " + (count === 1 ? singular : many);

  function initSimulator() {
    const sales = document.getElementById("s-vendas");
    const mix = document.getElementById("s-mix");
    const b2b = document.getElementById("s-b2b");
    if (!sales || !mix || !b2b) return;

    const out = {
      sales: document.getElementById("o-vendas"),
      mix: document.getElementById("o-mix"),
      b2b: document.getElementById("o-b2b"),
      month: document.getElementById("r-mes"),
      detail: document.getElementById("r-det"),
      year: document.getElementById("r-ano"),
    };

    function render() {
      const total = Number(sales.value);
      const diagnostics = Number(b2b.value);
      const annual = Math.round(total * (Number(mix.value) / 100));
      const monthly = total - annual;
      const sum = annual * COMMISSION_ANNUAL + monthly * COMMISSION_MONTHLY + diagnostics * COMMISSION_B2B;

      out.sales.textContent = String(total);
      out.mix.textContent = mix.value + "%";
      out.b2b.textContent = String(diagnostics);
      out.month.textContent = brl(Math.min(sum, MONTHLY_CAP));
      out.detail.textContent =
        plural(annual, T("venda anual", "annual sale"), T("vendas anuais", "annual sales")) + " (" + brl(annual * COMMISSION_ANNUAL) + ") + " +
        plural(monthly, T("mensal", "monthly"), T("mensais", "monthly")) + " (" + brl(monthly * COMMISSION_MONTHLY) + ") + " +
        plural(diagnostics, T("diagnóstico", "diagnostic"), T("diagnósticos", "diagnostics")) + " (" + brl(diagnostics * COMMISSION_B2B) + ").";
      out.year.textContent = brl(Math.min(sum * MONTHS_PER_YEAR, ANNUAL_CAP));
    }

    [sales, mix, b2b].forEach((input) => input.addEventListener("input", render));
    render();
  }

  function setFieldError(field, messageId, message) {
    document.getElementById(messageId).textContent = message || "";
    field.classList.toggle("is-invalid", Boolean(message));
    field.setAttribute("aria-invalid", message ? "true" : "false");
  }

  // Mesmo cálculo do worker (worker/src/afiliados.js) e do banco (cpf_valido).
  function cpfValido(raw) {
    const cpf = String(raw || "").replace(/\D/g, "");
    if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
    const digit = (n) => {
      let sum = 0;
      for (let i = 0; i < n; i++) sum += Number(cpf[i]) * (n + 1 - i);
      const dv = (sum * 10) % 11;
      return dv === 10 ? 0 : dv;
    };
    return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
  }

  // Sempre 55 + DDD + número; mesma regra do worker (worker/src/whatsapp.js) e do banco.
  function normalizeWhatsapp(raw) {
    const d = String(raw || "").replace(/\D/g, "").replace(/^0+/, "");
    if (d.startsWith("55") && (d.length === 12 || d.length === 13)) return d;
    if (d.length === 10 || d.length === 11) return "55" + d;
    return null;
  }

  function maskCpf(value) {
    const d = value.replace(/\D/g, "").slice(0, 11);
    return d.replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
  }

  function initForm() {
    const form = document.getElementById("f-cad");
    if (!form) return;
    const field = (id) => document.getElementById(id);
    const cpf = field("f-cpf");
    const pixType = field("f-pix-tipo");
    const pix = field("f-pix");
    const formMsg = form.querySelector("[data-form-msg]");
    const submit = form.querySelector("button[type=submit]");

    cpf.addEventListener("input", () => { cpf.value = maskCpf(cpf.value); });
    // Chave do tipo CPF: sugere o próprio CPF digitado.
    pixType.addEventListener("change", () => {
      if (pixType.value === "cpf" && !pix.value.trim()) pix.value = cpf.value.replace(/\D/g, "");
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      formMsg.hidden = true;
      const name = field("f-nome");
      const email = field("f-email");
      const channel = field("f-canal");
      const whatsapp = field("f-wa");

      const errors = [
        [name, "m-nome", name.value.trim() ? "" : T("Informe seu nome.", "Enter your name.")],
        [email, "m-email", EMAIL_PATTERN.test(email.value.trim()) ? "" : T("E-mail inválido.", "Invalid email.")],
        [whatsapp, "m-wa", normalizeWhatsapp(whatsapp.value) ? "" : T("WhatsApp com DDD, ex.: +55 (11) 98765-4321.", "WhatsApp with area code, e.g. +55 (11) 98765-4321.")],
        [channel, "m-canal", channel.value ? "" : T("Selecione um canal.", "Select a channel.")],
        [cpf, "m-cpf", cpfValido(cpf.value) ? "" : T("CPF inválido.", "Invalid CPF.")],
        [pixType, "m-pix-tipo", pixType.value ? "" : T("Selecione o tipo da chave.", "Select the key type.")],
        [pix, "m-pix", pix.value.trim() ? "" : T("Informe a chave Pix.", "Enter the Pix key.")],
      ];
      errors.forEach(([el, id, message]) => setFieldError(el, id, message));

      const firstInvalid = errors.find(([, , message]) => message);
      if (firstInvalid) {
        firstInvalid[0].focus();
        return;
      }

      submit.setAttribute("aria-busy", "true");
      try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.value.trim(),
            nome: name.value.trim(),
            canal: channel.value,
            whatsapp: normalizeWhatsapp(whatsapp.value),
            audiencia: field("f-aud").value.trim(),
            cpf: cpf.value,
            pix_tipo: pixType.value,
            pix: pix.value.trim(),
            _honey: field("f-honey").value,
          }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.ok) throw new Error(data.error || "http_" + response.status);
        document.querySelector("[data-ok-email]").textContent = email.value.trim();
        form.hidden = true;
        field("ok-msg").hidden = false;
      } catch (err) {
        formMsg.textContent = ERRORS[err.message] || ERRORS.padrao;
        formMsg.hidden = false;
      } finally {
        submit.removeAttribute("aria-busy");
      }
    });
  }

  initSimulator();
  initForm();
})();
