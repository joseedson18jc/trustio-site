// Tour "Conheça em 2 minutos" (tour.html): navegação, demonstração, recursos, segurança, planos e resumo.
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  law:svg('<path d="M12 3v18M5 21h14M4 7h16M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z"/>'),
  voice:svg('<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>'),
  doc:svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
  code:svg('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>'),
  server:svg('<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01"/>'),
  search:svg('<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>'),
  bot:svg('<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>'),
  chat:svg('<path d="M4 5h16v11H9l-5 4z"/>'),
  bell:svg('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>'),
  chart:svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  edit:svg('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>')
};
const MARK_PATHS = '<path fill="url(#lid)" d="M8 30v-2Q8 8 28 8h40q20 0 20 20v2Z"/><path fill="url(#bd)" d="M8 42h34v19q0 7 6 7t6-7V42h34v26q0 20-20 20H28Q8 88 8 68Z"/>';
const MARK = `<svg viewBox="0 0 96 96" aria-hidden="true">${MARK_PATHS}</svg>`;

const SECTORS = {
  juridico:{label:'Jurídico',icon:I.law,desc:'Jurisprudência, acervos, peças e alertas para escritórios e departamentos jurídicos.'},
  atendimento:{label:'Atendimento',icon:I.voice,desc:'VoiceAI e Omnichannel: o mesmo agente na ligação, no WhatsApp e no e-mail.'},
  documentos:{label:'Documentos e operações',icon:I.doc,desc:'Contratos, notas e laudos viram dados validados, com agentes nos seus fluxos.'},
  tecnologia:{label:'Tecnologia e dados',icon:I.code,desc:'Modelos privados com API no padrão OpenAI, logs e custos por equipe.'}
};
const VOL = {'1':'1 caso de uso','5':'Até 5 casos de uso','mais':'Mais, com infraestrutura própria'};
const DEMOS = {
  juridico:{title:'Pergunte ao acervo. Receba a resposta com a fonte.',h1:'Você pergunta',
    in:'<div class="bubble"><span class="typing" data-type="Qual o prazo de rescisão no contrato da unidade Sul?"></span></div>',
    steps:['Busca no acervo autorizado','Leitura do contrato','Resposta com citação'],
    h3:'Resposta com fonte',out:'<div class="bubble">30 dias, com aviso por escrito.</div><div class="src">↳ Contrato Sul · cl. 12.3</div><div class="review">✓ Pronto para revisão do time</div>'},
  documentos:{title:'Envie o documento. Receba os dados validados.',h1:'Você envia',
    in:`<div class="file"><span class="ico">${I.doc}</span><div>nota_fornecedor.pdf<small>1 página · exemplo</small></div></div><div class="bubble">Extraia CNPJ, valor e vencimento.</div>`,
    steps:['Leitura e OCR','Extração dos campos','Validação'],
    h3:'Campos extraídos',out:'<div class="field"><span>CNPJ</span>••.•••.•••/0001-••</div><div class="field"><span>Valor</span>R$ 12.480,00</div><div class="field"><span>Vencimento</span>10/03/2026</div><div class="review">✓ Validado · registrado na trilha</div>'},
  atendimento:{title:'O cliente liga. O agente resolve e registra.',h1:'O cliente pede',
    in:`<div class="file"><span class="ico">${I.voice}</span><div>Ligação recebida<small>número local · exemplo</small></div></div><div class="bubble"><span class="typing" data-type="Oi, preciso da segunda via do boleto."></span></div>`,
    steps:['Agente de voz entende o pedido','Consulta o sistema autorizado','Envia e registra'],
    h3:'Atendimento resolvido',out:'<div class="bubble">“Pronto! Enviei a segunda via no seu WhatsApp.”</div><div class="src">↳ Mesma conversa, voz → WhatsApp</div><div class="review">✓ Gravação e transcrição na trilha de auditoria</div>'},
  tecnologia:{title:'Mesma API que seu time já usa. Seu perímetro.',h1:'Seu sistema chama',
    in:'<div class="bubble code">POST /v1/chat/completions<br>model: "trustio-pro"<br><span class="typing" data-type="“Resuma o contrato 4402.”"></span></div>',
    steps:['Endpoint padrão OpenAI','Modelo no ambiente privado','Log e custo por equipe'],
    h3:'Resposta + registro',out:'<div class="bubble">Resumo do contrato 4402 gerado no seu ambiente.</div><div class="src">↳ ia.suaempresa.com.br · exemplo</div><div class="review">✓ Chamada registrada com uso e custo</div>'}
};
const FEATS = [
  {k:'infra',icon:I.server,t:'Infraestrutura privada',s:'Ambientes dedicados, hospedados no Brasil.',d:'Execute modelos e aplicações com isolamento, desempenho previsível e controle operacional. Implantação privada ou dedicada, com modelos open source selecionados.',a:'Todos os planos',for:['tecnologia','documentos','juridico','atendimento']},
  {k:'rag',icon:I.search,t:'RAG e busca inteligente',s:'Seus documentos viram respostas.',d:'Documentos e bases internas viram respostas contextualizadas e citadas. Cada pessoa recupera apenas o que tem permissão para ver.',a:'Todos os planos',for:['juridico','documentos']},
  {k:'agents',icon:I.bot,t:'Agentes corporativos',s:'Fluxos automatizados com regras.',d:'Agentes conectados a sistemas, políticas e dados autorizados pela sua empresa. Gatilho → política → ação → registro. Ações sensíveis podem exigir aprovação humana.',a:'A partir do Pro',for:['documentos','juridico']},
  {k:'ocr',icon:I.doc,t:'OCR e processamento',s:'Contratos, notas e laudos viram dados.',d:'Extraia, classifique e valide informações de documentos com pipelines adaptados aos seus processos.',a:'A partir do Pro',for:['documentos','juridico']},
  {k:'voice',icon:I.voice,t:'VoiceAI',s:'Agentes de voz que soam brasileiros.',d:'Modelos Grok Voice da xAI orquestrados pela Trustio: telefonia com números locais, ferramentas, guardrails e transferência para humano com contexto. Áudio processado em infraestrutura parceira no Brasil.',a:'Plano Dedicado',for:['atendimento']},
  {k:'omni',icon:I.chat,t:'Omnichannel',s:'Um agente, todos os canais.',d:'Voz, WhatsApp, Telegram, e-mail e SMS com o mesmo agente, a mesma memória e um só registro. O que foi dito por voz continua valendo no e-mail seguinte.',a:'Junto com o VoiceAI',for:['atendimento']},
  {k:'api',icon:I.code,t:'API padrão OpenAI',s:'Migrar é trocar a URL.',d:'SDKs oficiais e frameworks como LangChain funcionam sem adaptação. Troque de modelo sem reescrever código: sem lock-in.',a:'Todos os planos',for:['tecnologia']},
  {k:'obs',icon:I.chart,t:'Observabilidade e auditoria',s:'Logs, uso e custos desde a 1ª chamada.',d:'Logs e custos por equipe em todos os planos. SSO e trilha de auditoria completa no Pro; integração SIEM no Dedicado.',a:'Varia por plano',for:['tecnologia']},
  {k:'jur1',icon:I.law,t:'Jurisprudência atualizada',s:'Decisões e publicações monitoradas.',d:'Monitore decisões, movimentações e publicações dos tribunais superiores e demais fontes conectadas, conforme a disponibilidade das fontes oficiais integradas.',a:'Trustio Jurídico',for:['juridico'],only:'juridico'},
  {k:'jur2',icon:I.bell,t:'Seu agente avisa no celular',s:'Alertas quando algo relevante muda.',d:'Defina temas, processos, sessões ou causas sensíveis. O agente acompanha as fontes integradas e alerta os canais autorizados do seu time.',a:'Trustio Jurídico',for:['juridico'],only:'juridico'},
  {k:'jur3',icon:I.doc,t:'Petições e peças prontas',s:'A partir dos modelos do escritório.',d:'Organize modelos, teses, playbooks e peças. A IA adapta o conteúdo ao contexto e às regras do escritório, com revisão humana configurável.',a:'Trustio Jurídico',for:['juridico'],only:'juridico'},
  {k:'jur4',icon:I.chart,t:'Histórico de decisões',s:'Tendências por matéria e tribunal.',d:'Segmente por matéria, causa, tribunal e julgador quando disponível. Indicadores históricos não constituem garantia de resultado.',a:'Trustio Jurídico',for:['juridico'],only:'juridico'}
];
/* which plans each availability label covers (derived from the plan descriptions) */
const AV = {'Todos os planos':['starter','pro','dedicado'],'A partir do Pro':['pro','dedicado'],'Plano Dedicado':['dedicado'],'Junto com o VoiceAI':['dedicado'],'Varia por plano':['starter','pro','dedicado']};
const PLAN_SHORT = {starter:'Starter',pro:'Pro',dedicado:'Dedicado'};
const PLAN_NAMES = {starter:'Starter · R$ 2.900/mês',pro:'Pro · R$ 7.900/mês',dedicado:'Dedicado · R$ 19.900/mês'};
const LAYER = {boundary:['Trust boundary','Brasil · privado · isolado por cliente'],app:['Aplicações','Agentes · Voz · OCR'],trustio:['Trustio','Controle · Governança · APIs'],models:['Modelos','Escolha · Orquestração'],data:['Dados','Privados · Isolados · Auditáveis']};

const S = {step:0, sector:null, vol:null, feat:null, featFor:null, seen:new Set([0])};
const steps = [...document.querySelectorAll('.step')], N = steps.length;
const $ = id => document.getElementById(id);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NARROW = matchMedia('(max-width: 980px)');
const ready = () => !!(S.sector && S.vol);

function recommend(){
  const s=S.sector, v=S.vol;
  if(!s||!v) return {plan:'pro',why:''};
  if(v==='mais') return {plan:'dedicado',why:'Para mais de 5 casos de uso e infraestrutura própria, o <b>Dedicado</b> traz GPU, rede e identidade dedicadas.'};
  if(s==='atendimento') return {plan:'dedicado',why:'O <b>VoiceAI</b> está incluso no plano <b>Dedicado</b>, com integrações sob medida.'};
  if(v==='5') return {plan:'pro',why:'Até 5 casos de uso, com agentes, OCR, SSO e auditoria: o <b>Pro</b> cobre tudo.'};
  if(s==='juridico'||s==='documentos') return {plan:'pro',why:'Agentes e OCR, base dos fluxos de '+(s==='juridico'?'jurídico':'documentos')+', entram a partir do <b>Pro</b>.'};
  return {plan:'starter',why:'Para colocar 1 caso de uso em produção com API padrão OpenAI, o <b>Starter</b> é o caminho mais direto.'};
}

/* perimeter diagram: nested layers inside the trust boundary */
function perimeter(id,live){
  const L=[['boundary',8,26],['app',48,22],['trustio',88,18],['models',128,14],['data',168,10]];
  const NAME={app:'APLICAÇÕES',trustio:'TRUSTIO',models:'MODELOS'};
  const layers=L.map(([k,i,r])=>{
    const w=400-2*i;
    const t = k==='boundary' ? '<text x="24" y="33">TRUST BOUNDARY</text><text x="376" y="33" text-anchor="end">BR / PRIVATE</text>'
      : k==='data' ? `<g transform="translate(188 178) scale(.25)">${MARK_PATHS}</g><text x="200" y="221" text-anchor="middle">DADOS</text>`
      : `<text x="${i+16}" y="${i+25}">${NAME[k]}</text>`;
    return `<g class="ly" data-l="${k}"><rect x="${i}" y="${i}" width="${w}" height="${w}" rx="${r}"/>${t}</g>`;
  }).join('');
  const packets = live ? [['M222 168V56',0],['M232 222H344',.8],['M178 232V344',1.6],['M168 178H56',2.4]].map(([d,b])=>
    `<circle class="pk" r="2.4" opacity="0"><animateMotion path="${d}" dur="3.2s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.78;1" dur="3.2s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('') : '';
  return `<svg class="perim${live?' anim':''}" viewBox="0 0 400 400" role="img" aria-label="Diagrama: aplicações, Trustio, modelos e dados dentro de um perímetro privado no Brasil"><defs><radialGradient id="${id}-glow"><stop offset="0" stop-color="#2563eb" stop-opacity=".32"/><stop offset="1" stop-color="#2563eb" stop-opacity="0"/></radialGradient></defs><circle cx="200" cy="200" r="130" fill="url(#${id}-glow)"/>${layers}${packets}</svg>`;
}
$('heroArt').innerHTML = perimeter('hero',true);
$('secArt').innerHTML = perimeter('sec',false);
const heroSvg = $('heroArt').querySelector('svg');
if(REDUCED) heroSvg.pauseAnimations();

/* step 2 · choices */
$('sectors').innerHTML = Object.entries(SECTORS).map(([k,o]) =>
  `<button class="choice spot" data-s="${k}" aria-pressed="false"><span class="ic">${o.icon}</span><span class="mark" aria-hidden="true"></span><strong>${o.label}</strong><span class="d">${o.desc}</span></button>`).join('');
$('sectors').addEventListener('click',e=>{const b=e.target.closest('.choice');if(!b)return;S.sector=b.dataset.s;sync();});
$('volume').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.vol=b.dataset.v;sync();});

function sync(){
  document.querySelectorAll('.choice').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===S.sector));
  document.querySelectorAll('#volume button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.vol));
  const h=$('hint');
  h.classList.remove('nudge'); h.classList.toggle('ok',ready());
  h.textContent = ready() ? `Ótimo: vamos mostrar a Trustio para ${SECTORS[S.sector].label.toLowerCase()}.`
    : S.sector ? 'Agora escolha o volume.' : S.vol ? 'Agora escolha uma área.' : 'Escolha uma área e o volume para continuar.';
  renderFeats(); renderPlans(); renderSummary(); nav(); syncURL();
}
function nudge(){const h=$('hint');h.classList.remove('nudge');void h.offsetWidth;h.classList.add('nudge');}

/* step 3 · demo */
let timers=[];
function clearT(){timers.forEach(clearTimeout);timers=[];}
function T(fn,ms){timers.push(setTimeout(fn,ms));}
function typeInto(el,text,speed,done){let i=0;el.textContent='';(function tick(){el.textContent=text.slice(0,++i);if(i<text.length)T(tick,speed);else{el.classList.remove('typing');done&&done();}})();}
function follow(el){ /* stacked layouts: keep the newest part of the demo in view */
  const st=steps[S.step], r=el.getBoundingClientRect(), b=st.getBoundingClientRect();
  if(r.bottom>b.bottom-8) st.scrollBy({top:r.bottom-b.bottom+24,behavior:REDUCED?'auto':'smooth'});
}
function runDemo(){
  clearT();
  const d=DEMOS[S.sector||'juridico'], beats=['b1','b2','b3'].map($), bar=$('d2bar'), chat=$('chat');
  $('demoTitle').textContent=d.title; $('b1t').textContent=d.h1; $('b3t').textContent=d.h3;
  chat.innerHTML=`<div class="msg me">${d.in}</div>`;
  $('d2c').innerHTML=d.steps.map(s=>`<div><i></i>${s}</div>`).join('');
  $('trail').innerHTML='';
  const t=chat.querySelector('[data-type]'), rows=[...$('d2c').children];
  const reply=()=>{
    $('thinking')?.remove();
    chat.insertAdjacentHTML('beforeend',`<div class="msg ai"><span class="av">${MARK}</span><div class="out">${d.out}</div></div>`);
    $('trail').innerHTML='<div>09:41 · execução <b>registrada</b> na trilha de auditoria</div>';
  };
  if(REDUCED){
    if(t){t.textContent=t.dataset.type;t.classList.remove('typing');}
    rows.forEach(r=>r.classList.add('done')); bar.style.width='100%';
    beats.forEach(b=>b.classList.add('on')); reply(); return;
  }
  bar.style.transition='none'; bar.style.width='0'; void bar.offsetWidth; bar.style.transition='';
  beats.forEach(b=>b.classList.remove('on')); beats[0].classList.add('on');
  if(t) T(()=>typeInto(t,t.dataset.type,26,()=>T(stage2,400)),500); else T(stage2,1200);
  function stage2(){
    beats[1].classList.add('on'); bar.style.width='100%';
    chat.insertAdjacentHTML('beforeend',`<div class="msg ai" id="thinking"><span class="av">${MARK}</span><span class="thinking"><span class="dots3" aria-hidden="true"><i></i><i></i><i></i></span><span id="thinkTxt">${d.steps[0]}…</span></span></div>`);
    follow($('thinking'));
    rows.forEach((r,i)=>{
      T(()=>{r.classList.add('run');const tt=$('thinkTxt');if(tt)tt.textContent=d.steps[i]+'…';},i*720);
      T(()=>{r.classList.remove('run');r.classList.add('done');},i*720+680);
    });
    T(()=>{reply();beats[2].classList.add('on');follow(chat.lastElementChild);},rows.length*720+250);
  }
}
$('replay').addEventListener('click',runDemo);

/* step 4 · features: list + detail panel (accordion on narrow screens) */
function hl(f,s){if(!S.sector)return false;return s==='juridico'?f.only==='juridico':f.for.includes(s);}
function avail(f){
  const pl=AV[f.a];
  const chips = pl
    ? ['starter','pro','dedicado'].map(p=>pl.includes(p)?`<span class="chip on">${PLAN_SHORT[p]}</span>`:`<span class="chip">${PLAN_SHORT[p]}<span class="sr"> (não incluso)</span></span>`).join('')
    : `<span class="chip on">${f.a}</span>`;
  const note = f.a==='Varia por plano'||f.a==='Junto com o VoiceAI' ? `<p class="av-note">${f.a}</p>` : '';
  return `<div class="avail"><p class="label">Disponível em</p><div class="chips">${chips}</div>${note}</div>`;
}
function renderFeats(){
  const s=S.sector||'tecnologia';
  const rank=f=>hl(f,s)?2:f.for.includes(s)?1:0;
  const list=FEATS.filter(f=>!f.only||f.only===s).sort((a,b)=>rank(b)-rank(a)).slice(0,8);
  if(S.featFor!==s){S.feat=list[0].k;S.featFor=s;}
  $('featSub').textContent = S.sector ? `Destacamos o que mais importa para ${SECTORS[s].label.toLowerCase()}. Selecione um item para ver os detalhes.` : 'Selecione um item para ver os detalhes.';
  $('feats').innerHTML = list.map(f=>{
    const mine=hl(f,s);
    return `<div class="fi${mine?' mine':''}" data-k="${f.k}"><button class="fbtn" aria-expanded="false" aria-controls="fm-${f.k}"><span class="ic">${f.icon}</span><span><span class="tt">${f.t}</span><span class="ss">${f.s}</span></span>${mine?'<span class="fdot" title="Para você"><span class="sr">Para você</span></span>':'<span></span>'}<span class="chev" aria-hidden="true"></span></button><div class="more" id="fm-${f.k}"><div><p class="pd">${f.d}</p>${avail(f)}</div></div></div>`;
  }).join('');
  selectFeat(S.feat);
}
function selectFeat(k){
  S.feat=k; let cur=null;
  document.querySelectorAll('.fi').forEach(el=>{
    const on=el.dataset.k===k; el.classList.toggle('sel',on);
    el.querySelector('.fbtn').setAttribute('aria-expanded',on); if(on)cur=el;
  });
  const f=FEATS.find(x=>x.k===k); if(!f)return;
  $('fpanel').innerHTML=`<div class="pin">${cur&&cur.classList.contains('mine')?'<span class="flag">Para você</span>':''}<span class="pic">${f.icon}</span><h3>${f.t}</h3><p class="ps">${f.s}</p><p class="pd">${f.d}</p>${avail(f)}</div>`;
}
$('feats').addEventListener('click',e=>{
  const b=e.target.closest('.fbtn'); if(!b)return;
  const k=b.closest('.fi').dataset.k;
  selectFeat(NARROW.matches&&S.feat===k?null:k);
});
$('feats').addEventListener('keydown',e=>{
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
  const bs=[...document.querySelectorAll('.fbtn')], i=bs.indexOf(document.activeElement); if(i<0)return;
  e.preventDefault();
  const n=bs[(i+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length]; n.focus();
  if(!NARROW.matches) selectFeat(n.closest('.fi').dataset.k);
});

/* step 5 · security: each guarantee lights up its layer */
const secItems=[...document.querySelectorAll('.secitem')];
let secI=0, secHold=false;
function hlSec(i){
  secItems.forEach((x,j)=>x.classList.toggle('on',j===i));
  const l=secItems[i].dataset.l;
  document.querySelectorAll('#secArt .ly').forEach(g=>g.classList.toggle('hl',g.dataset.l===l));
  $('secCap').innerHTML=`<b>${LAYER[l][0]}</b><span>${LAYER[l][1]}</span>`;
}
function runSec(){
  secI=0; secHold=false; hlSec(0);
  if(REDUCED) return;
  (function tick(){T(()=>{if(!secHold){secI=(secI+1)%secItems.length;hlSec(secI);}tick();},3200);})();
}
const pickSec=e=>{const it=e.target.closest('.secitem');if(!it)return;secHold=true;secI=secItems.indexOf(it);hlSec(secI);};
$('seclist').addEventListener('mouseover',pickSec);
$('seclist').addEventListener('click',pickSec);
$('seclist').addEventListener('mouseleave',()=>{secHold=false;});

/* step 6 · plans */
function renderPlans(){
  const r=recommend(), on=ready();
  document.querySelectorAll('.plan').forEach(p=>p.classList.toggle('rec',on&&p.dataset.plan===r.plan));
  document.querySelectorAll('[data-col]').forEach(c=>c.classList.toggle('hl',on&&c.dataset.col===r.plan));
  $('why').innerHTML=r.why;
}
$('planCards').addEventListener('click',e=>{
  const b=e.target.closest('.incl'); if(!b)return;
  const p=b.closest('.plan'), open=!p.classList.contains('open');
  p.classList.toggle('open',open); b.setAttribute('aria-expanded',open);
  b.lastElementChild.textContent=open?'Ocultar':'Ver o que inclui';
});
document.querySelector('.tabs').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return;
  document.querySelectorAll('.tabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $('planCards').hidden=b.dataset.tab!=='cards'; $('planCmp').hidden=b.dataset.tab!=='cmp';
});

/* step 7 · summary, pre-written e-mail, copy */
function summaryText(){
  const l=['Olá, Trustio.','','Fiz o tour e quero conversar sobre o diagnóstico de caso de uso.',''];
  if(S.sector) l.push('Área: '+SECTORS[S.sector].label);
  if(S.vol) l.push('Volume: '+VOL[S.vol]);
  if(ready()) l.push('Plano sugerido: '+PLAN_NAMES[recommend().plan]);
  l.push('','O que queremos resolver: ','Tamanho da equipe: ','Quando precisamos rodando: ');
  return l.join('\n');
}
function renderSummary(){
  $('sumSector').textContent=S.sector?SECTORS[S.sector].label:'—';
  $('sumVol').textContent=S.vol?VOL[S.vol]:'—';
  $('sumPlan').textContent=ready()?PLAN_NAMES[recommend().plan]:'—';
  const t=$('talkBtn');
  t.href = S.sector==='juridico'?'juridico/':S.sector==='atendimento'?'voice.html':'empresas.html';
  t.textContent = S.sector==='juridico'?'Planejar implantação jurídica':S.sector==='atendimento'?'Solicitar o VoiceAI':'Falar com a Trustio';
  const subject='Diagnóstico de caso de uso'+(S.sector?' · '+SECTORS[S.sector].label:'');
  const href='mailto:contato@trustio.com.br?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(summaryText());
  document.querySelectorAll('[data-mail]').forEach(a=>a.href=href);
}
$('copyBtn').addEventListener('click',async()=>{
  const txt=summaryText(), btn=$('copyBtn'), lbl=btn.querySelector('.lbl');
  let ok=false;
  try{await navigator.clipboard.writeText(txt);ok=true;}
  catch(e){
    const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0';
    document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy');}catch(_){}ta.remove();
  }
  lbl.textContent=ok?'Copiado':'Não foi possível copiar'; btn.classList.toggle('ok',ok);
  setTimeout(()=>{lbl.textContent='Copiar resumo';btn.classList.remove('ok');},2200);
});
$('editBtn').addEventListener('click',()=>go(1));
$('ctx').addEventListener('click',()=>go(1));

/* navigation */
$('rail').innerHTML = steps.map((s,i)=>`<button data-tip="${s.dataset.title}" aria-label="Passo ${i+1}: ${s.dataset.title}"></button>`).join('');
const railBtns=[...$('rail').children];
function canLeave(i){return !(i===1&&!ready());}
function go(n){
  n=Math.max(0,Math.min(N-1,n));
  if(n>S.step){for(let i=S.step;i<n;i++){if(!canLeave(i)){n=i;break;}}}
  if(n===S.step){if(!canLeave(n))nudge();return;}
  show(n);
}
function show(n){
  steps.forEach((s,i)=>{s.classList.toggle('active',i===n);s.classList.toggle('past',i<n);s.inert=i!==n;});
  steps[n].scrollTop=0; S.step=n; S.seen.add(n); clearT();
  if(!REDUCED) heroSvg[n===0?'unpauseAnimations':'pauseAnimations']();
  if(n===2) runDemo();
  if(n===4) runSec();
  nav(); syncURL(); fade();
}
function nav(){
  const i=S.step;
  $('app').classList.toggle('first',i===0);
  $('stepNum').textContent=String(i+1).padStart(2,'0');
  $('stepTitle').textContent=steps[i].dataset.title;
  railBtns.forEach((b,j)=>{
    b.classList.toggle('done',j<i); b.classList.toggle('on',j===i); b.classList.toggle('seen',S.seen.has(j)&&j>i);
    j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current');
  });
  const c=$('ctx');
  c.hidden=!(S.sector&&i>=2);
  if(S.sector){c.innerHTML=`${SECTORS[S.sector].label}${I.edit}`;c.setAttribute('aria-label',`Área: ${SECTORS[S.sector].label}. Alterar escolhas`);}
  $('prev').style.visibility=i===0?'hidden':'visible';
  $('next').style.visibility=(i===0||i===N-1)?'hidden':'visible';
  $('next').setAttribute('aria-disabled',String(!canLeave(i)));
}
function syncURL(){
  try{
    const p=new URLSearchParams(location.search);
    S.step?p.set('step',S.step+1):p.delete('step');
    S.sector?p.set('s',S.sector):p.delete('s');
    S.vol?p.set('v',S.vol):p.delete('v');
    const qs=p.toString();
    history.replaceState(null,'',location.pathname+(qs?'?'+qs:'')+location.hash);
  }catch(e){/* sandboxed preview: state stays in memory */}
}
/* fade the bottom edge while there is more to scroll */
function fade(){const s=steps[S.step];s.classList.toggle('cut',s.scrollHeight-s.scrollTop-s.clientHeight>6);}
steps.forEach(s=>{s.addEventListener('scroll',fade,{passive:true});new ResizeObserver(fade).observe(s.firstElementChild);});
addEventListener('resize',fade);

$('prev').addEventListener('click',()=>go(S.step-1));
$('next').addEventListener('click',()=>go(S.step+1));
document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>go(S.step+1)));
$('rail').addEventListener('click',e=>{const i=railBtns.indexOf(e.target.closest('button'));if(i>=0)go(i);});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.target.closest&&e.target.closest('input,textarea,select,.cmpwrap'))return;
  if(e.key==='ArrowRight')go(S.step+1);
  if(e.key==='ArrowLeft')go(S.step-1);
});
/* swipe: horizontal only, and never while scrolling the comparison table */
let sx=null,sy=0;
$('main').addEventListener('touchstart',e=>{if(e.target.closest('.cmpwrap')){sx=null;return;}sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
$('main').addEventListener('touchend',e=>{
  if(sx===null)return;
  const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy; sx=null;
  if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*2)go(S.step+(dx<0?1:-1));
});
/* spotlight that follows the pointer on cards */
if(matchMedia('(hover: hover)').matches) document.addEventListener('pointermove',e=>{
  const el=e.target.closest&&e.target.closest('.spot'); if(!el)return;
  const r=el.getBoundingClientRect();
  el.style.setProperty('--mx',(e.clientX-r.left)+'px'); el.style.setProperty('--my',(e.clientY-r.top)+'px');
},{passive:true});

/* restore from link: ?step=N&s=juridico&v=5 */
const q=new URLSearchParams(location.search);
if(SECTORS[q.get('s')])S.sector=q.get('s');
if(VOL[q.get('v')])S.vol=q.get('v');
let first=Math.max(0,Math.min(N-1,(parseInt(q.get('step'),10)||1)-1));
if(first>1&&!ready()) first=1;
S.seen.add(first);
sync(); show(first);
