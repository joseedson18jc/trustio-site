# trustio-site

Site estático da Trustio. Trabalhe em branch e PR. Merge só com ok do Zé.

O que sobe com o merge no `main`:
- As páginas, para trustio.com.br.
- `supabase/`: migrações e funções, direto em produção. A função `lembrete-oferta` não está em `supabase.yml`.
- `worker/` (api.trustio.com.br) e `gate/`: não conte com isso. Veja `worker/README.md`; sem confirmação do deploy, diga "no main, ainda não publicado".

Este arquivo fica público, como todo o repositório: nada de segredo, dado de cliente ou nota interna aqui.

## Regras que não mudam
- Não apague arquivo, página, tabela nem recurso que esteja no ar. Se algo parece sobrar, liste e pergunte.
- Sem `<script>` inline, `style=""` inline ou recurso de terceiros (a CSP bloqueia).
- Mudou CSS ou JS: rode `npm run stamp` antes do commit.
- Mudou texto em português: ponha a tradução em `i18n/en/<página>.json`, rode `npm run i18n` e confira com `npm run i18n:check`.
- Página nova: `sitemap.xml`, navegação (computador, celular, rodapé), `vite.config.js`, `scripts/build-worker.mjs`, `PAGINAS` em `scripts/i18n.mjs` e o dicionário dela em `i18n/en/`.
- Privacidade e termos: não edite sem revisão jurídica.
- Outra sessão pode estar no mesmo repositório: `git fetch` e veja os PRs abertos antes de começar.

## O que testar
Rode uma vez a linha do que você mudou. `npm test` inteiro (cerca de 70 s) uma vez, no fim, só se mexeu em código.

| Mudou | Rode |
|---|---|
| Texto, cor, imagem, espaçamento | `npm run stamp:check`, `npm run i18n:check` e uma olhada na página a 1440 e 390 px |
| `assets/chat*.js` | `test:chat-render`, `test:velocidade`, `test:parar` |
| `assets/redesign-v4.*` e outros scripts de página | Abra a página e clique no caminho alterado |
| `supabase/functions/chat`, `assets/chat-skills.js` | `test:modelos`, `test:parar`, `test:skills` e `node tests/busca.test.mjs` |
| `supabase/functions/voz`, `assets/voz*.js` | `test:voz` |
| CRM (`assets/crm.js`, `supabase/functions/crm-*`) | `test:crm-admin`, `test:crm-audit` |
| Cobrança, Stripe, liberação de acesso, qualquer migração (não o texto de `planos.html`) | `test:worker`, `test:pagamentos`, `test:crm-admin`, e confira o quanto precisar |
| Login e cadastro (`assets/auth-config.js`, `gate/`) | `test:auth`, `test:gate`, e confira o quanto precisar |
| `worker/`, `mac/` | `test:worker`, `test:mac` |

- Não rode os testes E2E (`scripts/test-e2e.mjs`) para mudança de texto ou estilo.
- `PROJECT.md`, `TEST_INFRA.md` e `TEST_READY.md` são do redesenho de out/2026. Não siga as metas de teste deles.
- `npm run checklist:campanha`: o item 1 está desatualizado. Leia os outros.

## Escopo e revisão
- Faça o que foi pedido. Outras melhorias: liste no fim do PR.
- Página nova, redesenho ou melhoria que muda várias partes da página: subagente `critico-fresco` antes de pedir o merge, no máximo duas rodadas.
- Estas regras valem acima de skills que pedem TDD ou mais verificação.
- Depois do merge, abra a página em trustio.com.br e confirme a mudança antes de dizer que está no ar.
