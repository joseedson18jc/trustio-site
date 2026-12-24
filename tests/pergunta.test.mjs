// Pergunta da página inicial até o chat (assets/pergunta.js): guarda só no navegador, vale 24 h,
// nunca vai no endereço, e o chat recebe como rascunho.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const fonte = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const SCRIPT = fonte('assets/pergunta.js');
const HORA = 60 * 60 * 1000;

function navegador({ mapa = new Map(), bloqueado = false, agora = Date.now(), aviso = null } = {}) {
  const loja = {
    getItem: (k) => { if (bloqueado) throw new Error('SecurityError'); return mapa.has(k) ? mapa.get(k) : null; },
    setItem: (k, v) => { if (bloqueado) throw new Error('QuotaExceededError'); mapa.set(k, String(v)); },
    removeItem: (k) => { if (bloqueado) throw new Error('SecurityError'); mapa.delete(k); },
  };
  const ctx = {
    localStorage: loja,
    Date: { now: () => agora },
    document: { querySelector: (s) => (s === '[data-pergunta-guardada]' ? aviso : null) },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(SCRIPT, ctx);
  return ctx.TRUSTIO_PERGUNTA;
}

test('guarda, lê sem apagar e apaga quando pedido', () => {
  const mapa = new Map();
  assert.equal(navegador({ mapa }).guardar('  Que teses cabem?  '), true);
  assert.equal(navegador({ mapa }).ler(), 'Que teses cabem?');
  assert.equal(navegador({ mapa }).ler(), 'Que teses cabem?');
  navegador({ mapa }).apagar();
  assert.equal(navegador({ mapa }).ler(), '');
});

test('vale 24 horas; depois disso some do navegador', () => {
  const mapa = new Map(), t0 = 1_800_000_000_000;
  navegador({ mapa, agora: t0 }).guardar('oi');
  assert.equal(navegador({ mapa, agora: t0 + 23 * HORA }).ler(), 'oi');
  assert.equal(navegador({ mapa, agora: t0 + 25 * HORA }).ler(), '');
  assert.equal(mapa.size, 0);
});

test('vazio não guarda; texto longo é cortado; valor estragado é apagado', () => {
  const mapa = new Map();
  assert.equal(navegador({ mapa }).guardar('   '), false);
  assert.equal(mapa.size, 0);
  navegador({ mapa }).guardar('x'.repeat(5000));
  assert.equal(navegador({ mapa }).ler().length, 2000);
  for (const ruim of ['{', '"texto"', '{"t":5,"em":1}', '{"t":"oi"}', 'null']) {
    mapa.clear(); mapa.set('trustio-pergunta', ruim);
    assert.equal(navegador({ mapa }).ler(), '');
    assert.equal(mapa.size, 0, ruim);
  }
});

test('navegador sem armazenamento: não quebra e diz que não guardou', () => {
  const p = navegador({ bloqueado: true });
  assert.equal(p.guardar('oi'), false);
  assert.equal(p.ler(), '');
  p.apagar();
});

test('aviso do cadastro aparece só com pergunta guardada, e o botão apaga', () => {
  const novoAviso = () => { const b = { addEventListener: (_e, f) => { b.clicar = f; } }; return { hidden: true, botao: b, querySelector: () => b }; };
  const mapa = new Map(), sem = novoAviso();
  navegador({ mapa, aviso: sem });
  assert.equal(sem.hidden, true);
  navegador({ mapa }).guardar('oi');
  const com = novoAviso();
  navegador({ mapa, aviso: com });
  assert.equal(com.hidden, false);
  com.botao.clicar();
  assert.equal(com.hidden, true);
  assert.equal(mapa.size, 0);
});

test('páginas: o campo não tem name (nada de pergunta no endereço) e pergunta.js vem antes de quem usa', () => {
  for (const p of ['index.html', 'en/index.html']) {
    const campo = fonte(p).match(/<input id="q"[^>]*>/)[0];
    assert.doesNotMatch(campo, /\bname=/, p);
  }
  for (const [p, depois] of [['index.html', 'inicio.js'], ['cadastro.html', 'conta.js'], ['entrar.html', 'conta.js'], ['app/index.html', 'chat.js']]) {
    for (const q of [p, 'en/' + p]) {
      const html = fonte(q), i = html.indexOf('assets/pergunta.js'), j = html.indexOf('assets/' + depois);
      assert.ok(i > 0 && j > i, `${q}: pergunta.js antes de ${depois}`);
    }
  }
});
