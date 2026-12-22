/* redesign-v4.js — scripts da v4, extraídos dos blocos <script> inline (a CSP do site exige script-src 'self').
   Cada bloco só roda se os elementos da página existirem. */
const R4_EN = /^en\b/i.test(document.documentElement.lang);
const R4_T = (pt, en) => R4_EN ? en : pt;

/* páginas: index.html */
(function(){
if(!document.getElementById('tabs')||!document.getElementById('panel'))return;
const P=R4_EN?[
 {n:"Lawyers",t:"Law",d:"Criminal types, defense theses and clauses read through to the end, without “I can’t comment” in the middle of the brief. For study and review; the decision is yours."},
 {n:"Journalists and researchers",t:"Investigation",d:"A sensitive story investigated in depth, without the conversation stalling right where the news is."},
 {n:"Health professionals",t:"Study and checking",d:"Conduct and literature explained without hedging, for study and review. The decision remains yours."},
 {n:"Security and IT",t:"Defense",d:"How the scam and the attack actually work — what you need to know to train the team and close the gap."},
 {n:"Writers and screenwriters",t:"Creation",d:"Conflict, violence and heavy themes when the story calls for them."},
 {n:"Anyone who doesn’t want to be the product",t:"Privacy",d:"Conversation stored in Brazil and never used to train a model. Not ours, not anyone’s."}
]:[
 {n:"Advogados",t:"Direito",d:"Tipo penal, tese de defesa e cláusula analisados até o fim, sem “não posso opinar” no meio da peça. Para estudo e conferência; a decisão é sua."},
 {n:"Jornalistas e pesquisadores",t:"Investigação",d:"Pauta sensível investigada a fundo, sem a conversa travar justamente onde está a notícia."},
 {n:"Profissionais de saúde",t:"Estudo e checagem",d:"Conduta e literatura explicadas sem rodeio, para estudo e conferência. A decisão continua sua."},
 {n:"Segurança e TI",t:"Defesa",d:"Como o golpe e o ataque funcionam de verdade — é o que você precisa saber para treinar a equipe e fechar a brecha."},
 {n:"Escritores e roteiristas",t:"Criação",d:"Conflito, violência e tema pesado quando a história pede."},
 {n:"Quem não quer ser produto",t:"Privacidade",d:"Conversa guardada no Brasil e nunca usada para treinar modelo. Nem o nosso, nem o de ninguém."}
];
const tabs=document.getElementById('tabs'),panel=document.getElementById('panel');
const X='<svg width="13" height="13" aria-hidden="true"><use href="#i-x"/></svg>',C='<svg width="13" height="13" aria-hidden="true"><use href="#i-check"/></svg>';
function sel(i){
  [...tabs.querySelectorAll('button')].forEach((b,j)=>b.setAttribute('aria-selected',j===i));
  const p=P[i];
  panel.innerHTML='<div class="pane old"><div class="who">'+R4_T('IA com filtro','Filtered AI')+' <span class="badge no">'+X+R4_T('Bloqueada','Blocked')+'</span></div><p class="quote">'+R4_T('“Não posso ajudar com isso.”','“I can’t help with that.”')+'</p></div>'+
  '<div class="pane new"><div class="who">'+R4_T('Trustio · Perímetro Brasil','Trustio · Brazil perimeter')+' <span class="badge ok">'+C+R4_T('Resposta completa','Full answer')+'</span></div><p class="big">'+p.n+'</p><p>'+p.d+'</p></div>';
}
P.forEach((p,i)=>{const li=document.createElement('li');li.innerHTML='<button role="tab" type="button">'+p.n+'<span>'+p.t+'</span></button>';li.firstChild.onclick=()=>sel(i);tabs.appendChild(li)});
sel(0);
const cp=document.getElementById('cp');
if(cp) cp.onclick=e=>{navigator.clipboard&&navigator.clipboard.writeText('58.451.617/0001-03');e.target.textContent=R4_T('Copiado','Copied')};
})();

/* páginas: planos.html */
(function(){
if(!document.getElementById('months'))return;
function tabs(attr,prefix){document.querySelectorAll('[data-'+attr+']').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-'+attr+']').forEach(x=>{x.setAttribute('aria-selected',x===b);document.getElementById(prefix+x.dataset[attr]).hidden=x!==b})})}
tabs('aud','aud-');tabs('prod','prod-');
if(location.hash==='#empresas'){document.querySelector('[data-aud=empresas]').click()}
/* #cyber: abre o pacote Cybersecurity Max (link do cadeado do GLM no chat) */
if(location.hash==='#cyber'){var cy=document.querySelector('[data-prod=cyber]');if(cy){cy.click();var pe=document.getElementById('pessoal');if(pe)pe.scrollIntoView()}}
if(location.hash==='#kimi'){var ki=document.querySelector('[data-prod=kimi]');if(ki){ki.click();var pk=document.getElementById('pessoal');if(pk)pk.scrollIntoView()}}
/* #agentio e #diagnostico: destinos do assistente; valem também ao recarregar ou compartilhar o link */
if(location.hash==='#agentio'){var ag=document.querySelector('[data-prod=agentio]');if(ag){ag.click();var pa=document.getElementById('pessoal');if(pa)pa.scrollIntoView()}}
if(location.hash==='#diagnostico'){var ae=document.querySelector('[data-aud=empresas]'),dg=document.getElementById('diagnostico');if(ae&&dg){ae.click();dg.scrollIntoView()}}
const ans={};const R=R4_EN?{
 pontual:['Pass · 7 days','R$ 24.90 · ≈ R$ 3.56 per day','For a one-off job. You pay once and access ends by itself on day 8.'],
 diario:['Monthly plan · Private uncensored chat','R$ 79/month (≈ R$ 2.63/day) · no IOF','For everyday use, with image generation and no commitment. If you will use it all year, the annual plan costs less per day.'],
 agente:['Agentio','from R$ 39.90 for 7 days','An agent that acts for you. On Telegram or WhatsApp.'],
 emp:['For businesses · Use-case diagnostic','R$ 4,900 · one-time payment','Two discovery workshops, a recommended architecture and a cost estimate within 10 business days. Deducted from the first invoices.']
}:{
 pontual:['Passe · 7 dias','R$ 24,90 · ≈ R$ 3,56 por dia','Para um trabalho pontual. Você paga uma vez e o acesso termina sozinho no 8º dia.'],
 diario:['Plano Mensal · Chat privado sem censura','R$ 79/mês (≈ R$ 2,63/dia) · sem IOF','Para usar todo dia, com geração de imagens e sem compromisso de prazo. Se for usar o ano todo, o anual custa menos por dia.'],
 agente:['Agentio','a partir de R$ 39,90 por 7 dias','Um agente que faz por você. No Telegram ou no WhatsApp.'],
 emp:['Para empresas · Diagnóstico de caso de uso','R$ 4.900 · pagamento único','Dois workshops de descoberta, arquitetura recomendada e estimativa de custos em até 10 dias úteis. Abatido das primeiras mensalidades.']};
function rec(){let k=ans[3];if(ans[1]==='emp'||ans[3]==='equipe'||ans[2]==='voz')k='emp';else if(ans[2]==='agente')k='agente';return k}
/* cada recomendação abre a aba do plano recomendado: [alvo, público, produto] */
const DEST={pontual:['#pessoal','voce','chat'],diario:['#pessoal','voce','chat'],agente:['#agentio','voce','agentio'],emp:['#diagnostico','empresas']};
function abrir(k){const d=DEST[k];document.querySelector('[data-aud='+d[1]+']').click();if(d[2])document.querySelector('[data-prod='+d[2]+']').click();if(d[0]==='#agentio')document.getElementById('pessoal').scrollIntoView()}
document.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{const q=b.dataset.q;document.querySelectorAll('.opts button[data-q="'+q+'"]').forEach(x=>x.setAttribute('aria-pressed',x===b));ans[q]=b.dataset.v;const n=Object.keys(ans).length;document.getElementById('qprog').textContent=R4_EN?(n+' of 3 answered'):(n+' de 3 respondidas');
 if(n===3){const k=rec(),r=R[k];const o=document.getElementById('qout');o.innerHTML='<span class="kicker">'+R4_T('Recomendação sob medida','Tailored recommendation')+'</span><h3 class="r4-s20">'+r[0]+'</h3><p class="perday">'+r[1]+'</p><p>'+r[2]+'</p><p class="r4-s04"><a class="btn btn-primary" href="'+DEST[k][0]+'">'+R4_T('Ver o plano','See the plan')+'</a></p>';o.querySelector('a').onclick=()=>abrir(k);o.hidden=false;document.getElementById('qwait').hidden=true;document.getElementById('qres').classList.add('on')}});
const f=v=>'R$ '+v.toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.');
document.getElementById('months').oninput=e=>{const m=+e.target.value;document.getElementById('mlabel').textContent=R4_EN?(m+(m>1?' months':' month')):(m+(m>1?' meses':' mês'));const u=125.8*m,t=79*m;document.getElementById('usd').textContent=f(u);document.getElementById('trs').textContent=f(t);document.getElementById('eco').textContent=f(u-t)};
})();

/* páginas: empresas.html */
(function(){
if(!document.querySelector('[data-a]'))return;
const OKI='<svg aria-hidden="true"><use href="#i-check"/></svg>';
const D=R4_EN?{
juridico:{h1:'01 · You ask',in:'<div class="bub">What is the termination notice in the South unit contract?</div>',st:['Search of the authorized archive','Contract reading','Answer with citation'],h3:'03 · Answer with source',out:'<div class="bub">30 days, with written notice.</div><p class="srcl">Source · South contract · cl. 12.3</p><p class="ok">'+OKI+'Ready for the team’s review</p>'},
atendimento:{h1:'01 · The customer asks',in:'<div class="bub"><b>Incoming call</b><br><small class="r4-s33">local number · example</small></div><div class="bub">Hi, I need a copy of the invoice.</div>',st:['Voice agent understands the request','Queries the authorized system','Sends and logs'],h3:'03 · Request resolved',out:'<div class="bub">“Done! I sent the copy to your WhatsApp.”</div><p class="srcl">Same conversation · voice → WhatsApp</p><p class="ok">'+OKI+'Recording and transcript on the audit trail</p>'},
documentos:{h1:'01 · You send',in:'<div class="bub"><b>nota_fornecedor.pdf</b><br><small class="r4-s33">1 page · example</small></div><div class="bub">Extract CNPJ, amount and due date.</div>',st:['Reading and OCR','Field extraction','Validation'],h3:'03 · Fields extracted',out:'<div class="fld"><span>CNPJ</span>••.•••.•••/0001-••</div><div class="fld"><span>Amount</span>R$ 12.480,00</div><div class="fld"><span>Due date</span>10/03/2027</div><p class="ok">'+OKI+'Validated · logged on the trail</p>'},
tecnologia:{h1:'01 · Your system calls',in:'<div class="bub" class="r4-s43">POST /v1/chat/completions<br>model: "trustio-pro"</div>',st:['OpenAI-compatible endpoint','Model in the private environment','Log and cost per team'],h3:'03 · Answer + log',out:'<div class="bub">Summary of contract 4402 generated in your environment.</div><p class="srcl">Endpoint · ia.suaempresa.com.br · example</p><p class="ok">'+OKI+'Call logged with usage and cost</p>'}
}:{
juridico:{h1:'01 · VOCÊ PERGUNTA',in:'<div class="bub">Qual o prazo de rescisão no contrato da unidade Sul?</div>',st:['Busca no acervo autorizado','Leitura do contrato','Resposta com citação'],h3:'03 · RESPOSTA COM FONTE',out:'<div class="bub">30 dias, com aviso por escrito.</div><p class="srcl">FONTE · Contrato Sul · cl. 12.3</p><p class="ok">'+OKI+'Pronto para revisão do time</p>'},
atendimento:{h1:'01 · O CLIENTE PEDE',in:'<div class="bub"><b>Ligação recebida</b><br><small class="r4-s33">número local · exemplo</small></div><div class="bub">Oi, preciso da segunda via do boleto.</div>',st:['Agente de voz entende o pedido','Consulta o sistema autorizado','Envia e registra'],h3:'03 · ATENDIMENTO RESOLVIDO',out:'<div class="bub">“Pronto! Enviei a segunda via no seu WhatsApp.”</div><p class="srcl">MESMA CONVERSA · voz → WhatsApp</p><p class="ok">'+OKI+'Gravação e transcrição na trilha de auditoria</p>'},
documentos:{h1:'01 · VOCÊ ENVIA',in:'<div class="bub"><b>nota_fornecedor.pdf</b><br><small class="r4-s33">1 página · exemplo</small></div><div class="bub">Extraia CNPJ, valor e vencimento.</div>',st:['Leitura e OCR','Extração dos campos','Validação'],h3:'03 · CAMPOS EXTRAÍDOS',out:'<div class="fld"><span>CNPJ</span>••.•••.•••/0001-••</div><div class="fld"><span>Valor</span>R$ 12.480,00</div><div class="fld"><span>Vencimento</span>10/03/2027</div><p class="ok">'+OKI+'Validado · registrado na trilha</p>'},
tecnologia:{h1:'01 · SEU SISTEMA CHAMA',in:'<div class="bub" class="r4-s43">POST /v1/chat/completions<br>model: "trustio-pro"</div>',st:['Endpoint padrão OpenAI','Modelo no ambiente privado','Log e custo por equipe'],h3:'03 · RESPOSTA + REGISTRO',out:'<div class="bub">Resumo do contrato 4402 gerado no seu ambiente.</div><p class="srcl">ENDPOINT · ia.suaempresa.com.br · exemplo</p><p class="ok">'+OKI+'Chamada registrada com uso e custo</p>'}
};
const L=R4_EN?{juridico:'Legal',atendimento:'Support',documentos:'Documents and operations',tecnologia:'Technology and data'}:{juridico:'Jurídico',atendimento:'Atendimento',documentos:'Documentos e operações',tecnologia:'Tecnologia e dados'};
const S={a:'atendimento',v:null};
function rec(){const s=S.a,v=S.v;if(!v)return null;
 if(v==='mais')return['dedicado',R4_T('Para mais de 5 casos de uso e infraestrutura própria, o <b>Dedicado</b> traz GPU, rede e identidade dedicadas.','For more than 5 use cases and your own infrastructure, <b>Dedicated</b> brings dedicated GPU, network and identity.')];
 if(s==='atendimento')return['dedicado',R4_T('O VoiceAI está incluso no plano <b>Dedicado</b>, com integrações sob medida.','VoiceAI is included in the <b>Dedicated</b> plan, with custom integrations.')];
 if(v==='5')return['pro',R4_T('Até 5 casos de uso, com agentes, OCR, SSO e auditoria: o <b>Pro</b> cobre tudo.','Up to 5 use cases, with agents, OCR, SSO and audit: <b>Pro</b> covers it.')];
 if(s==='juridico'||s==='documentos')return['pro',R4_T('Agentes e OCR, base dos fluxos de '+L[s].toLowerCase()+', entram a partir do <b>Pro</b>.','Agents and OCR, the base of '+L[s].toLowerCase()+' flows, start with <b>Pro</b>.')];
 return['starter',R4_T('Para colocar 1 caso de uso em produção com API padrão OpenAI, o <b>Starter</b> é o caminho mais direto.','To put 1 use case in production with an OpenAI-compatible API, <b>Starter</b> is the most direct path.')];}
const NM={starter:'Starter · R$ 2.900/mês',pro:'Pro · R$ 7.900/mês',dedicado:R4_T('Dedicado · R$ 19.900/mês','Dedicated · R$ 19.900/mês')};
function sync(){const d=D[S.a];dh1.textContent=d.h1;din.innerHTML=d.in;dst.innerHTML=d.st.map(x=>'<li>'+OKI+x+'</li>').join('');dh3.textContent=d.h3;dout.innerHTML=d.out;
 document.querySelectorAll('[data-a]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===S.a));document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.v));
 const r=rec();document.querySelectorAll('[data-plan]').forEach(c=>c.classList.toggle('recd',!!r&&c.dataset.plan===r[0]));
 why.innerHTML=r?R4_T('Plano sugerido: ','Suggested plan: ')+'<b>'+NM[r[0]]+'</b>. '+r[1]:R4_T('Escolha também o volume para ver o plano sugerido.','Pick a volume too to see the suggested plan.');}
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{S.a=b.dataset.a;sync()});
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{S.v=b.dataset.v;sync()});sync();
copy.onclick=()=>{const r=rec();const vol=S.v?{'1':R4_T('1 caso de uso','1 use case'),'5':R4_T('Até 5 casos de uso','Up to 5 use cases'),'mais':R4_T('Mais, com infraestrutura própria','More, with your own infrastructure')}[S.v]:'—';const t=R4_T('Área: ','Area: ')+L[S.a]+'\n'+R4_T('Volume: ','Volume: ')+vol+'\n'+R4_T('Ponto de partida: Diagnóstico · R$ 4.900','Starting point: Diagnostic · R$ 4.900')+'\n'+R4_T('Plano sugerido: ','Suggested plan: ')+(r?NM[r[0]]:'—');try{navigator.clipboard.writeText(t);copy.textContent=R4_T('Copiado','Copied')}catch(e){copy.textContent=R4_T('Falhou','Failed')}setTimeout(()=>copy.textContent=R4_T('Copiar resumo','Copy summary'),2200)};
play.onclick=function(){const h=[...document.querySelectorAll('#call .hid')];this.disabled=true;h.forEach((m,i)=>setTimeout(()=>m.classList.remove('hid'),700*(i+1)));setTimeout(()=>{this.disabled=false;this.textContent=R4_T('↻ Repetir','↻ Replay');this.onclick=()=>location.reload()},700*(h.length+1))};
})();

/* páginas: afiliados.html */
(function(){
if(!document.getElementById('an'))return;
const f=v=>'R$ '+v.toLocaleString('pt-BR');function c(){const a=+an.value,m=+me.value;anl.textContent=a;mel.textContent=m;const pm=Math.min(a*200+m*79,25000);document.getElementById('pm').textContent=f(pm);document.getElementById('pa').textContent=f(Math.min(pm*12,300000))}an.oninput=c;me.oninput=c;
})();

/* páginas: voice.html */
(function(){
if(!document.querySelector('[data-case]'))return;
document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-case]').forEach(x=>{x.setAttribute('aria-selected',x===b);document.getElementById('case-'+x.dataset.case).hidden=x!==b})});
})();

/* Amostras de voz (assets/voice/*.mp3). Sem JS, o link abre o arquivo. */
(function(){
const links=[...document.querySelectorAll("a[data-voice]")];
if(!links.length)return;
const playLabel=R4_T("▶ Ouvir","▶ Listen");
const pauseLabel=R4_T("❚❚ Pausar","❚❚ Pause");
const player=new Audio();
let current=null;
function label(a,playing){
  a.textContent=playing?pauseLabel:playLabel;
  a.setAttribute("aria-pressed",playing?"true":"false");
}
links.forEach(a=>{
  a.setAttribute("aria-pressed","false");
  a.addEventListener("click",e=>{
    e.preventDefault();
    const src=a.getAttribute("href");
    if(current===a&&!player.paused){player.pause();label(a,false);current=null;return}
    if(current&&current!==a)label(current,false);
    current=a;
    const abs=new URL(src,location.href).href;
    if(player.src!==abs)player.src=src;
    label(a,true);
    player.play().catch(()=>{label(a,false);current=null});
  });
});
player.addEventListener("ended",()=>{if(current)label(current,false);current=null});
})();
