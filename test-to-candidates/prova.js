/*
 * Avaliação Técnica Trustio — prova monitorada por webcam.
 *
 * O gabarito (Q1–Q8) e a rubrica da Q9 NÃO ficam neste arquivo: o servidor receptor
 * (trustio_exam_backend.py) corrige as respostas e grava o objeto evaluatorGrading dentro do
 * relatorio.json. Assim o candidato não consegue ver o gabarito pelo código-fonte da página.
 */
(() => {
  'use strict';

  const CONFIG = {
    durationSeconds: 20 * 60,
    videoBitrateBps: 350000,
    recordFps: 15,
    photoMaxSide: 2000,
    uploadEndpoint: 'https://provas-api.trustio.com.br/api/upload'
  };

  const QUESTIONS = [
    { id: 1, lang: 'PT-BR', type: 'closed', promptHtml: 'No cenário de troca de posse após um login legítimo (<em>T<sub>2</sub></em>), o que o modelo proposto indica sobre o impacto do fator de autenticação inicial (como o Face ID) na redução da perda?', options: { A: 'O uso de um fator inicial mais forte reduz a perda residual proporcionalmente ao seu FMR.', B: 'O FMR do fator de entrada não reduz a perda nesse cenário, deixando o mesmo risco residual que um módulo facial fraco.', C: 'A camada contínua torna-se redundante se o fator pontual inicial tiver falsa aceitação inferior a 10<sup>-6</sup>.', D: 'O fator de login bloqueia automaticamente a sessão caso ocorra uma movimentação brusca nos primeiros 10 segundos.' } },
    { id: 2, lang: 'PT-BR', type: 'closed', promptHtml: 'Qual é o tempo aproximado de uso natural necessário para que a camada contínua de IMU atinja a paridade de erro com o Face ID (falsa aceitação de 1 em 1.000.000) sob o modelo gaussiano declarado (<em>d&#39;</em> = 1,5)?', options: { A: 'Cerca de 1 segundo.', B: 'Cerca de 15 segundos.', C: 'Cerca de 27 segundos.', D: 'Cerca de 60 segundos.' } },
    { id: 3, lang: 'PT-BR', type: 'closed', promptHtml: 'Por que o artigo afirma que a normalização do sinal de microtremor é uma condição indispensável antes de incorporá-lo à evidência acumulativa?', options: { A: 'Porque o microtremor bruto não contém nenhuma informação discriminante entre o titular e o impostor.', B: 'Porque deslocamentos fisiológicos persistentes (como fadiga ou estresse) acumulam-se contra o dono, gerando altos índices de falso step-up.', C: 'Porque os sensores inerciais dos smartphones modernos não conseguem captar frequências abaixo de 100 Hz sem normalização.', D: 'Porque a normalização elimina completamente a necessidade de utilizar o acelerômetro e o giroscópio em conjunto.' } },
    { id: 4, lang: 'PT-BR', type: 'closed', promptHtml: 'De acordo com a regra de construção da composição estritamente aditiva fail-closed (<em>P = B ⊕ L</em>), como a camada contínua (<em>L</em>) interage com a política de autenticação de base (<em>B</em>)?', options: { A: 'A camada contínua pode dispensar exigências da política de base sempre que a confiança acumulada for alta.', B: 'A camada contínua opera de forma independente, substituindo a política de base após o desbloqueio inicial.', C: 'A camada contínua pode exigir reautenticação (step-up), mas nunca dispensar uma exigência da política de base.', D: 'A camada contínua altera os contadores de bloqueio da política de base para forçar o fallback por senha numérica.' } },
    { id: 5, lang: 'PT-BR', type: 'closed', promptHtml: 'Por que as Resoluções BCB nº 402 e 403 (que limitam o Pix em dispositivos não cadastrados) não resolvem o problema central abordado pelo artigo?', options: { A: 'Porque o limite diário de R$ 1.000 é alto demais para evitar fraudes rápidas.', B: 'Porque no roubo ou furto com tela desbloqueada, o celular utilizado pelo criminoso já é o dispositivo cadastrado do cliente.', C: 'Porque o Mecanismo Especial de Devolução (MED) já recupera mais de 90% dos valores transferidos via Pix.', D: 'Porque as resoluções se aplicam exclusivamente a transações realizadas fora do horário comercial.' } },
    { id: 6, lang: 'PT-BR', type: 'closed', promptHtml: 'Segundo o artigo, o que acontece quando se tenta corrigir a desigualdade de fricção de um usuário (cuja evidência média cai à metade) apenas ajustando o limiar de decisão?', options: { A: 'O problema é resolvido sem efeitos colaterais na segurança da conta.', B: 'A latência de detecção cai pela metade, beneficiando a experiência do usuário.', C: 'O risco de fraude é deslocado para a conta desse mesmo usuário.', D: 'O sistema passa a exigir o microdesafio háptico em 100% das transações.' } },
    { id: 7, lang: 'EN', type: 'closed', promptHtml: 'In the simulated counterfactual of a device handover followed by a R$ 50,000 transfer within 10 seconds, how does the value-based step-up gate using the Shiryaev posterior perform compared to having no continuous layer?', options: { A: 'It reduces impostor completion loss from 100% to 1.1%, while requesting a step-up from legitimate owners in 28% of those transfers.', B: 'It completely eliminates impostor loss (0%) without ever interrupting legitimate owners.', C: 'It reduces impostor loss to 50%, requiring step-up verification in 100% of legitimate high-value transfers.', D: 'It shows no statistical improvement over the baseline policy within the first 10 seconds of a handover.' } },
    { id: 8, lang: 'EN', type: 'closed', promptHtml: 'What happens in the proposed model if the sequential detector ignores serial correlation between observation windows?', options: { A: 'The false alarm rate is multiplied by a factor of 15 to 47.', B: 'The detection delay is reduced by half without affecting user friction.', C: 'The system automatically switches from CUSUM to a fixed-window detector.', D: 'The false acceptance rate drops below the NIST SP 800-63B-4 threshold immediately.' } },
    { id: 9, lang: 'PT-BR', type: 'open_photo', promptHtml: '<strong>Questão aberta:</strong> Comparando o Face ID e a camada contínua de biometria comportamental por IMU proposta no artigo, qual oferece a proteção biométrica mais forte: o Face ID sozinho, a IMU sozinha ou os dois combinados? Explique por quê e prove matematicamente — usando a decomposição do risco da sessão apresentada no artigo e a composição estritamente aditiva fail-closed — por que a arquitetura combinada é estritamente superior.' }
  ];
  const OPEN_ID = QUESTIONS[QUESTIONS.length - 1].id;

  const state = {
    phase: 'entry', candidate: { name: '', email: '', doc: '', phone: '' },
    camActive: false, simMode: false, stream: null,
    mediaRecorder: null, recordedChunks: [], recordedBlob: null, recordedBlobUrl: null,
    recordCanvas: null, recordCtx: null, drawTimerId: null,
    recordingSeconds: 0, recTimerId: null, watchdogId: null, examTimerId: null, camLost: false,
    secondsLeft: CONFIG.durationSeconds, startedAt: null, finishedAt: null,
    currentIndex: 0, answers: {}, tabSwitches: 0, proctorEvents: [], uploadResult: null
  };

  const $ = (id) => document.getElementById(id);
  const dom = {
    screenEntry: $('screen-entry'), screenExam: $('screen-exam'), screenSummary: $('screen-summary'), examHeader: $('exam-header'),
    headerCandidateName: $('header-candidate-name'), headerRecLabel: $('header-rec-label'), headerRecDot: $('header-rec-dot'),
    timerBox: $('timer-box'), timerDisplay: $('timer-display'), progressBar: $('progress-bar'), entryForm: $('entry-form'),
    inputName: $('candidate-name'), inputEmail: $('candidate-email'), inputDoc: $('candidate-doc'), inputPhone: $('candidate-phone'),
    consentCheckbox: $('consent-checkbox'), btnStartExam: $('btn-start-exam'), startHint: $('start-hint'),
    setupVideo: $('setup-video'), setupVideoPlaceholder: $('setup-video-placeholder'), camStatusBadge: $('cam-status-badge'),
    btnEnableCam: $('btn-enable-cam'), camErrorBox: $('cam-error-box'), camErrorMsg: $('cam-error-msg'), btnEnableSim: $('btn-enable-sim'),
    qBadge: $('q-badge'), qTypeLabel: $('q-type-label'), qTitle: $('q-title'), qOptionsContainer: $('q-options-container'), qOpenContainer: $('q-open-container'),
    q11FileInput: $('q11-file-input'), btnQ11WebcamSnap: $('btn-q11-webcam-snap'), q11PreviewWrapper: $('q11-preview-wrapper'),
    q11PreviewImg: $('q11-preview-img'), q11FileName: $('q11-file-name'), btnQ11RemovePhoto: $('btn-q11-remove-photo'), q11Notes: $('q11-notes'),
    btnPrev: $('btn-prev'), btnNext: $('btn-next'), btnFinishOpen: $('btn-finish-open'), btnSidebarFinish: $('btn-sidebar-finish'),
    examVideo: $('exam-video'), examSimOverlay: $('exam-sim-overlay'), liveRecTime: $('live-rec-time'), tabSwitchCount: $('tab-switch-count'),
    questionGrid: $('question-grid'), answeredCounter: $('answered-counter'),
    modalConfirm: $('modal-confirm'), modalConfirmDesc: $('modal-confirm-desc'), btnCancelFinish: $('btn-cancel-finish'), btnConfirmFinish: $('btn-confirm-finish'),
    modalCamLost: $('modal-cam-lost'), btnReconnectCam: $('btn-reconnect-cam'),
    summarySubtitle: $('summary-subtitle'), sumUploadStatus: $('sum-upload-status'), sumUploadText: $('sum-upload-text'),
    sumTimeUsed: $('sum-time-used'), sumAnswered: $('sum-answered'), sumScore: $('sum-score'), sumTabSwitches: $('sum-tab-switches'),
    sumVideoSection: $('sum-video-section'), sumVideoPlayer: $('sum-video-player'), btnDownloadVideo: $('btn-download-video'),
    sumQ11Content: $('sum-q11-content'), btnDownloadJson: $('btn-download-json'), btnRestart: $('btn-restart')
  };

  const icons = () => { if (window.lucide) window.lucide.createIcons(); };
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeDoc = () => (state.candidate.doc || 'candidato').replace(/[^a-zA-Z0-9_-]/g, '') || 'candidato';

  function showToast(msg, type = 'info') {
    const tones = { info: 'bg-zinc-900 text-white', success: 'bg-emerald-600 text-white', warning: 'bg-amber-600 text-white', error: 'bg-rose-600 text-white' };
    const el = document.createElement('div');
    el.className = `pointer-events-auto px-3.5 py-2.5 rounded-xl shadow-lg text-xs font-medium transition-opacity duration-300 ${tones[type] || tones.info}`;
    el.textContent = msg;
    $('toast-container').appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 3200);
  }
  function formatMMSS(sec) { const s = Math.max(0, Math.floor(sec)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  function logProctor(event, detail = '') { state.proctorEvents.push({ timestamp: new Date().toISOString(), event, detail }); }
  function isAnswered(q) { const a = state.answers[q.id]; return q.type === 'closed' ? typeof a === 'string' && a.length > 0 : Boolean(a && a.photoDataUrl); }
  function countAnswered() { return QUESTIONS.filter(isAnswered).length; }

  // ---------------------------------------------------------------------------
  // IndexedDB: cópia de segurança dos blocos de vídeo (1 por segundo)
  // ---------------------------------------------------------------------------
  let dbPromise = null;
  function openVideoDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('IndexedDB unavailable'));
      const req = indexedDB.open('trustio_proctoring_db', 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('chunks')) req.result.createObjectStore('chunks', { autoIncrement: true }); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }).catch((err) => { dbPromise = null; throw err; });
    return dbPromise;
  }
  async function persistChunk(blob) { try { const db = await openVideoDB(); db.transaction('chunks', 'readwrite').objectStore('chunks').add({ ts: Date.now(), blob }); } catch (_) {} }
  async function clearPersistedChunks() { try { const db = await openVideoDB(); db.transaction('chunks', 'readwrite').objectStore('chunks').clear(); } catch (_) {} }

  // ---------------------------------------------------------------------------
  // Webcam
  // ---------------------------------------------------------------------------
  function watchTracks(stream) {
    stream.getVideoTracks().forEach((t) => { t.addEventListener('ended', () => onCameraLost('track_ended')); });
  }
  function onCameraLost(reason) {
    if (state.phase !== 'exam' || state.simMode || state.camLost) return;
    state.camLost = true;
    logProctor('webcam_disconnected', reason);
    dom.modalCamLost.classList.remove('hidden');
  }

  async function requestWebcam() {
    if (!navigator.mediaDevices?.getUserMedia) { handleCameraError('Navegador sem suporte a WebRTC. Use Chrome, Edge, Firefox ou Safari atualizados.'); return false; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
      state.stream = stream; state.camActive = true; state.simMode = false;
      watchTracks(stream);
      dom.setupVideo.srcObject = stream; dom.setupVideo.classList.remove('hidden'); dom.setupVideo.play().catch(() => {});
      dom.setupVideoPlaceholder.classList.add('hidden'); dom.camErrorBox.classList.add('hidden');
      dom.camStatusBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700';
      dom.camStatusBadge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Ativa';
      dom.btnEnableCam.innerHTML = '<i data-lucide="check" class="w-4 h-4"></i> Webcam Pronta';
      icons(); updateStartButton(); showToast('Webcam conectada!', 'success');
      return true;
    } catch (err) {
      const msg = err?.name === 'NotAllowedError' ? 'Permissão negada ou bloqueada pelo navegador.' : err?.name === 'NotFoundError' ? 'Nenhuma webcam encontrada.' : err?.name === 'NotReadableError' ? 'A câmera está em uso por outro aplicativo.' : `Erro (${err?.name || 'Câmera'}): ${err?.message || ''}`;
      handleCameraError(msg); return false;
    }
  }
  function handleCameraError(msg) {
    state.camActive = false; dom.camErrorMsg.textContent = msg; dom.camErrorBox.classList.remove('hidden');
    dom.camStatusBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700';
    dom.camStatusBadge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Bloqueada'; updateStartButton();
  }
  function enableSimulationMode() {
    state.simMode = true; state.camActive = false;
    dom.camStatusBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-900 text-white';
    dom.camStatusBadge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Simulação';
    dom.camErrorBox.classList.add('hidden'); updateStartButton(); showToast('Modo simulação ativado.', 'info');
  }

  // ---------------------------------------------------------------------------
  // Gravação contínua. O gravador grava um canvas alimentado pelo vídeo da webcam,
  // então uma reconexão da câmera continua no MESMO arquivo .webm, sem cortes.
  // ---------------------------------------------------------------------------
  function startCanvasFeed() {
    const c = document.createElement('canvas');
    c.width = 640; c.height = 480;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#09090b'; ctx.fillRect(0, 0, c.width, c.height);
    state.recordCanvas = c; state.recordCtx = ctx;
    const draw = () => {
      const v = dom.examVideo;
      if (v.videoWidth && v.readyState >= 2 && !state.camLost) {
        if (c.width !== v.videoWidth || c.height !== v.videoHeight) { c.width = v.videoWidth; c.height = v.videoHeight; }
        ctx.drawImage(v, 0, 0, c.width, c.height);
      } else {
        ctx.fillStyle = '#09090b'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.fillStyle = '#f43f5e'; ctx.font = '600 20px Inter, sans-serif';
        ctx.fillText('WEBCAM DESCONECTADA ' + new Date().toLocaleTimeString('pt-BR'), 24, 48);
      }
    };
    draw();
    // setInterval (e não requestAnimationFrame) continua rodando, mais devagar, com a aba oculta.
    state.drawTimerId = setInterval(draw, Math.round(1000 / CONFIG.recordFps));
    return c.captureStream(CONFIG.recordFps);
  }

  function startRecording() {
    state.recordedChunks = []; state.recordingSeconds = 0; state.recordedBlob = null; state.camLost = false;
    if (state.recordedBlobUrl) { URL.revokeObjectURL(state.recordedBlobUrl); state.recordedBlobUrl = null; }
    state.recTimerId = setInterval(() => { state.recordingSeconds++; dom.liveRecTime.textContent = formatMMSS(state.recordingSeconds); }, 1000);
    if (state.simMode || !state.stream) { logProctor('recording_simulated'); return; }
    const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m));
    try {
      let source = state.stream;
      try { if (HTMLCanvasElement.prototype.captureStream) source = startCanvasFeed(); } catch (_) { source = state.stream; }
      const opts = { videoBitsPerSecond: CONFIG.videoBitrateBps }; if (mime) opts.mimeType = mime;
      const recorder = new MediaRecorder(source, opts);
      clearPersistedChunks();
      recorder.ondataavailable = (e) => { if (e.data?.size > 0) { state.recordedChunks.push(e.data); persistChunk(e.data); } };
      recorder.onerror = (e) => logProctor('recording_error', e?.error?.message || 'MediaRecorder error');
      recorder.start(1000); state.mediaRecorder = recorder;
      logProctor('recording_started', `${recorder.mimeType || 'default'}${source === state.stream ? '' : ' (canvas)'}`);
      state.watchdogId = setInterval(() => {
        if (state.phase !== 'exam' || state.simMode) return;
        if (!state.stream?.getVideoTracks().some((t) => t.readyState === 'live')) onCameraLost('watchdog');
      }, 1500);
    } catch (err) { logProctor('recording_error', err?.message || 'MediaRecorder error'); showToast('Gravação indisponível neste navegador.', 'warning'); }
  }
  function stopRecording() {
    clearInterval(state.recTimerId); clearInterval(state.watchdogId);
    return new Promise((resolve) => {
      const finish = () => { clearInterval(state.drawTimerId); stopTracks(); resolve(); };
      const rec = state.mediaRecorder;
      if (rec && rec.state !== 'inactive') {
        rec.onstop = () => {
          if (state.recordedChunks.length) {
            state.recordedBlob = new Blob(state.recordedChunks, { type: rec.mimeType || 'video/webm' });
            state.recordedBlobUrl = URL.createObjectURL(state.recordedBlob);
          }
          finish();
        };
        try { rec.requestData(); } catch (_) {}
        rec.stop();
      } else { finish(); }
    });
  }
  function stopTracks() { state.stream?.getTracks().forEach((t) => t.stop()); state.stream = null; state.camActive = false; }
  function videoExtension() { return /mp4/.test(state.recordedBlob?.type || '') ? 'mp4' : 'webm'; }

  // ---------------------------------------------------------------------------
  // Fluxo da prova
  // ---------------------------------------------------------------------------
  function updateStartButton() {
    const ready = (state.camActive || state.simMode) && dom.consentCheckbox.checked;
    dom.btnStartExam.disabled = !ready;
    dom.startHint.textContent = !(state.camActive || state.simMode) ? 'Ative a webcam ao lado para liberar o início.' : !dom.consentCheckbox.checked ? 'Confirme a autorização de gravação acima.' : 'Tudo pronto para iniciar.';
  }
  function startExam(e) {
    e.preventDefault();
    const name = dom.inputName.value.trim(), email = dom.inputEmail.value.trim(), doc = dom.inputDoc.value.trim();
    if (!name || !email || !doc) { showToast('Preencha Nome, E-mail e Documento.', 'warning'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast('Informe um e-mail válido.', 'warning'); return; }
    if (!dom.consentCheckbox.checked || (!state.camActive && !state.simMode)) return;
    state.candidate = { name, email, doc, phone: dom.inputPhone.value.trim() };
    state.phase = 'exam'; state.startedAt = new Date().toISOString(); state.secondsLeft = CONFIG.durationSeconds; state.currentIndex = 0; state.answers = {}; state.tabSwitches = 0; state.proctorEvents = []; state.uploadResult = null;
    logProctor('exam_started', navigator.userAgent);
    dom.headerCandidateName.textContent = `${name} • ${doc}`; dom.tabSwitchCount.textContent = '0';
    if (state.simMode) { dom.examVideo.classList.add('hidden'); dom.examSimOverlay.classList.remove('hidden'); dom.headerRecLabel.textContent = 'SIM'; dom.headerRecDot.classList.remove('rec-dot'); }
    else { dom.examVideo.srcObject = state.stream; dom.examVideo.classList.remove('hidden'); dom.examVideo.play().catch(() => {}); dom.examSimOverlay.classList.add('hidden'); dom.headerRecLabel.textContent = 'REC'; dom.headerRecDot.classList.add('rec-dot'); }
    dom.screenEntry.classList.add('hidden'); dom.screenSummary.classList.add('hidden'); dom.examHeader.classList.remove('hidden'); dom.screenExam.classList.remove('hidden');
    startRecording(); startCountdown(); renderQuestion(); renderGrid(); icons();
    window.scrollTo(0, 0);
  }
  function startCountdown() {
    clearInterval(state.examTimerId); updateTimerUI();
    const endsAt = Date.now() + state.secondsLeft * 1000;
    // Baseado no relógio (não em ticks): o tempo não "congela" se a aba for desacelerada.
    state.examTimerId = setInterval(() => {
      state.secondsLeft = Math.max(0, Math.round((endsAt - Date.now()) / 1000)); updateTimerUI();
      if (state.secondsLeft <= 0) { clearInterval(state.examTimerId); showToast('Tempo esgotado! Enviando...', 'warning'); finalizeExam('timeout'); }
    }, 1000);
  }
  function updateTimerUI() {
    dom.timerDisplay.textContent = formatMMSS(state.secondsLeft);
    const base = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-sm font-semibold tabular-nums';
    dom.timerBox.className = state.secondsLeft <= 60 ? `${base} bg-rose-600 text-white animate-pulse` : state.secondsLeft <= 300 ? `${base} bg-amber-600 text-white` : `${base} bg-zinc-900 text-white`;
  }
  function renderQuestion() {
    const q = QUESTIONS[state.currentIndex];
    dom.qBadge.textContent = `Questão ${q.id} de ${QUESTIONS.length}`; dom.qTitle.innerHTML = q.promptHtml;
    if (q.type === 'closed') {
      dom.qTypeLabel.textContent = `${q.lang} • Múltipla Escolha (A–D)`; dom.qOptionsContainer.classList.remove('hidden'); dom.qOpenContainer.classList.add('hidden'); dom.qOptionsContainer.innerHTML = '';
      const selected = state.answers[q.id] || '';
      Object.entries(q.options).forEach(([letter, text]) => {
        const active = selected === letter; const btn = document.createElement('button'); btn.type = 'button';
        btn.className = `w-full text-left px-4 py-3.5 rounded-xl border transition flex items-center gap-3.5 ${active ? 'border-zinc-900 bg-zinc-900 text-white shadow-sm' : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/80 text-zinc-800'}`;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.innerHTML = `<span class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold shrink-0 ${active ? 'bg-white/15 text-white' : 'bg-zinc-100 text-zinc-600'}">${letter}</span><span class="text-sm sm:text-[15px] leading-snug">${text}</span>`;
        btn.addEventListener('click', () => selectAnswer(q, letter));
        dom.qOptionsContainer.appendChild(btn);
      });
    } else {
      dom.qTypeLabel.textContent = `${q.lang} • Questão Aberta (Foto)`; dom.qOptionsContainer.classList.add('hidden'); dom.qOpenContainer.classList.remove('hidden');
      const q9 = state.answers[OPEN_ID] || { photoDataUrl: '', photoName: '', notes: '' };
      dom.q11Notes.value = q9.notes || '';
      if (q9.photoDataUrl) { dom.q11PreviewImg.src = q9.photoDataUrl; dom.q11FileName.textContent = q9.photoName || 'foto_q9.jpg'; dom.q11PreviewWrapper.classList.remove('hidden'); }
      else { dom.q11PreviewWrapper.classList.add('hidden'); }
    }
    dom.btnPrev.disabled = state.currentIndex === 0;
    const isLast = state.currentIndex === QUESTIONS.length - 1;
    dom.btnNext.classList.toggle('hidden', isLast); dom.btnFinishOpen.classList.toggle('hidden', !isLast);
    updateProgress(); icons();
  }
  function selectAnswer(q, letter) {
    if (state.answers[q.id] !== letter) logProctor('answer_selected', `Q${q.id}=${letter}`);
    state.answers[q.id] = letter; renderQuestion(); renderGrid();
  }
  function goTo(idx) { if (idx < 0 || idx >= QUESTIONS.length) return; state.currentIndex = idx; renderQuestion(); renderGrid(); }
  function renderGrid() {
    dom.questionGrid.innerHTML = '';
    QUESTIONS.forEach((q, idx) => {
      const current = idx === state.currentIndex, done = isAnswered(q), btn = document.createElement('button');
      btn.type = 'button'; btn.textContent = q.id; btn.setAttribute('aria-label', `Ir para a questão ${q.id}`);
      btn.className = `h-8 rounded-lg text-xs font-medium transition ${current ? 'bg-zinc-900 text-white ring-2 ring-zinc-900/20' : done ? 'bg-emerald-500 text-white hover:bg-emerald-600' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'}`;
      btn.addEventListener('click', () => goTo(idx));
      dom.questionGrid.appendChild(btn);
    });
    updateProgress();
  }
  function updateProgress() { const d = countAnswered(); dom.progressBar.style.width = `${Math.round((d / QUESTIONS.length) * 100)}%`; dom.answeredCounter.textContent = `${d} / ${QUESTIONS.length}`; }

  // ---------------------------------------------------------------------------
  // Q9: foto do cálculo (arquivo, câmera do celular ou webcam)
  // ---------------------------------------------------------------------------
  function setQ9Photo(dataUrl, photoName) {
    state.answers[OPEN_ID] = { ...(state.answers[OPEN_ID] || {}), photoDataUrl: dataUrl, photoName };
    logProctor('q9_photo_attached', photoName);
    renderQuestion(); renderGrid(); showToast('Foto anexada.', 'success');
  }
  // Reduz fotos grandes (12 MP do celular) para no máx. 2000 px em JPEG, legível e leve para envio.
  function shrinkImage(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, CONFIG.photoMaxSide / Math.max(img.naturalWidth, img.naturalHeight));
        if (scale === 1 && dataUrl.length < 3_000_000) return resolve(dataUrl);
        const c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        try { resolve(c.toDataURL('image/jpeg', 0.88)); } catch (_) { resolve(dataUrl); }
      };
      img.onerror = () => resolve(dataUrl); // ex.: HEIC em navegador que não decodifica — mantém o original
      img.src = dataUrl;
    });
  }
  dom.q11FileInput.addEventListener('change', (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (!f.type.startsWith('image/') && !/\.(heic|heif)$/i.test(f.name)) { showToast('Selecione uma imagem válida.', 'error'); return; }
    const r = new FileReader();
    r.onload = async () => setQ9Photo(await shrinkImage(r.result), f.name);
    r.readAsDataURL(f);
  });
  dom.btnQ11WebcamSnap.addEventListener('click', () => {
    if (state.simMode || !state.stream || !dom.examVideo.videoWidth) { showToast('Ative uma webcam real ou use Enviar Foto.', 'warning'); return; }
    const c = document.createElement('canvas'); c.width = dom.examVideo.videoWidth; c.height = dom.examVideo.videoHeight;
    c.getContext('2d').drawImage(dom.examVideo, 0, 0);
    setQ9Photo(c.toDataURL('image/jpeg', 0.9), `webcam_q9_${Date.now()}.jpg`);
  });
  dom.btnQ11RemovePhoto.addEventListener('click', () => {
    state.answers[OPEN_ID] = { ...(state.answers[OPEN_ID] || {}), photoDataUrl: '', photoName: '' };
    dom.q11FileInput.value = ''; logProctor('q9_photo_removed'); renderQuestion(); renderGrid();
  });
  dom.q11Notes.addEventListener('input', (e) => { state.answers[OPEN_ID] = { ...(state.answers[OPEN_ID] || {}), notes: e.target.value }; });

  // ---------------------------------------------------------------------------
  // Relatório (sem gabarito: o servidor acrescenta evaluatorGrading)
  // ---------------------------------------------------------------------------
  function buildReport(timeUsed) {
    return {
      schema: 'trustio-exam-report/v2',
      candidate: state.candidate, startedAt: state.startedAt, finishedAt: state.finishedAt,
      timeUsedSeconds: timeUsed, durationSeconds: CONFIG.durationSeconds,
      simulationMode: state.simMode, tabSwitches: state.tabSwitches,
      recording: { seconds: state.recordingSeconds, bytes: state.recordedBlob?.size || 0, mimeType: state.recordedBlob?.type || null },
      userAgent: navigator.userAgent,
      proctorEvents: state.proctorEvents, answers: state.answers
    };
  }

  function openConfirmModal() {
    const done = countAnswered(), hasPhoto = isAnswered(QUESTIONS[QUESTIONS.length - 1]);
    dom.modalConfirmDesc.textContent = `Você respondeu ${done} de ${QUESTIONS.length} questões.${hasPhoto ? '' : ' A foto da Questão 9 ainda não foi anexada.'}`;
    dom.modalConfirm.classList.remove('hidden');
  }
  let finalizing = false;
  async function finalizeExam(reason = 'manual') {
    if (finalizing || state.phase !== 'exam') return;
    finalizing = true;
    dom.modalConfirm.classList.add('hidden'); dom.modalCamLost.classList.add('hidden'); clearInterval(state.examTimerId);
    state.phase = 'summary'; state.finishedAt = new Date().toISOString(); logProctor('exam_finished', reason);
    await stopRecording();
    const timeUsed = CONFIG.durationSeconds - Math.max(0, state.secondsLeft);
    dom.summarySubtitle.textContent = `${state.candidate.name} • ${new Date(state.finishedAt).toLocaleTimeString('pt-BR')}`;
    dom.sumTimeUsed.textContent = formatMMSS(timeUsed); dom.sumAnswered.textContent = `${countAnswered()} / ${QUESTIONS.length}`;
    dom.sumScore.textContent = 'Em revisão'; dom.sumTabSwitches.textContent = String(state.tabSwitches);
    if (state.recordedBlobUrl) {
      dom.sumVideoSection.classList.remove('hidden'); dom.sumVideoPlayer.src = state.recordedBlobUrl;
      dom.btnDownloadVideo.href = state.recordedBlobUrl; dom.btnDownloadVideo.download = `gravacao_${safeDoc()}.${videoExtension()}`;
    } else { dom.sumVideoSection.classList.add('hidden'); }
    const q9 = state.answers[OPEN_ID] || {};
    dom.sumQ11Content.innerHTML = q9.photoDataUrl ? `<img src="${escapeHtml(q9.photoDataUrl)}" alt="Resolução Q9" class="max-h-64 rounded-lg border border-zinc-200 mb-2 bg-white" />${q9.notes ? `<p><strong>Obs.:</strong> ${escapeHtml(q9.notes)}</p>` : ''}` : '<p class="text-rose-600">Nenhuma foto anexada.</p>';
    dom.examHeader.classList.add('hidden'); dom.screenExam.classList.add('hidden'); dom.screenSummary.classList.remove('hidden'); icons();
    window.scrollTo(0, 0);
    await uploadSubmission(timeUsed);
    finalizing = false;
  }

  function triggerAutoVideoDownload() {
    if (!state.recordedBlobUrl) return;
    const a = document.createElement('a'); a.href = state.recordedBlobUrl;
    a.download = `gravacao_${safeDoc()}.${videoExtension()}`;
    document.body.appendChild(a); a.click(); a.remove();
  }
  function setUploadStatus(tone, text) {
    const tones = { neutral: 'bg-zinc-50 border-zinc-200 text-zinc-700', ok: 'bg-emerald-50 border-emerald-200 text-emerald-900', warn: 'bg-amber-50 border-amber-200 text-amber-900', err: 'bg-rose-50 border-rose-200 text-rose-900' };
    dom.sumUploadStatus.className = `mb-6 p-3.5 rounded-xl border text-xs sm:text-sm flex items-center gap-2.5 ${tones[tone] || tones.neutral}`;
    dom.sumUploadText.textContent = text;
  }
  const endpointConfigured = () => CONFIG.uploadEndpoint && !CONFIG.uploadEndpoint.startsWith('__');

  async function uploadSubmission(timeUsed) {
    if (!endpointConfigured()) {
      setUploadStatus('warn', 'Gravação salva localmente (.webm) e em IndexedDB. Preencha CONFIG.uploadEndpoint para envio direto à base de dados.');
      triggerAutoVideoDownload(); return;
    }
    const reportJson = JSON.stringify(buildReport(timeUsed));
    for (let attempt = 1; attempt <= 3; attempt++) {
      setUploadStatus('neutral', `Enviando gravação e respostas (tentativa ${attempt}/3)... Não feche esta página.`);
      try {
        const fd = new FormData();
        fd.append('candidate_name', state.candidate.name); fd.append('candidate_email', state.candidate.email); fd.append('candidate_doc', state.candidate.doc);
        fd.append('report', new Blob([reportJson], { type: 'application/json' }), 'relatorio.json');
        if (state.recordedBlob) fd.append('video', state.recordedBlob, `gravacao_${safeDoc()}.${videoExtension()}`);
        const res = await fetch(CONFIG.uploadEndpoint, { method: 'POST', body: fd });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        state.uploadResult = await res.json().catch(() => ({}));
        await clearPersistedChunks();
        const protocolo = state.uploadResult?.submission_id ? ` Protocolo: ${state.uploadResult.submission_id}.` : '';
        setUploadStatus('ok', `Gravação intacta e respostas enviadas com sucesso para a base de dados.${protocolo}`);
        return;
      } catch (err) {
        if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 1500));
        else {
          setUploadStatus('err', `Falha no envio (${err.message}). Download automático do vídeo iniciado para backup — envie o arquivo e o relatório (.json) ao recrutador.`);
          triggerAutoVideoDownload();
        }
      }
    }
  }

  function downloadJson() {
    const timeUsed = CONFIG.durationSeconds - Math.max(0, state.secondsLeft);
    const url = URL.createObjectURL(new Blob([JSON.stringify(buildReport(timeUsed), null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `prova_${state.candidate.name.replace(/\s+/g, '_').toLowerCase() || 'candidato'}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function resetApp() {
    state.phase = 'entry'; state.simMode = false; state.camActive = false;
    dom.setupVideo.classList.add('hidden'); dom.setupVideoPlaceholder.classList.remove('hidden');
    dom.camStatusBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-600';
    dom.camStatusBadge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-zinc-400"></span> Inativa';
    dom.btnEnableCam.innerHTML = '<i data-lucide="camera" class="w-4 h-4"></i> Ativar Webcam';
    dom.consentCheckbox.checked = false; dom.screenSummary.classList.add('hidden'); dom.screenEntry.classList.remove('hidden');
    updateStartButton(); icons();
  }

  // ---------------------------------------------------------------------------
  // Eventos
  // ---------------------------------------------------------------------------
  dom.btnEnableCam.addEventListener('click', requestWebcam);
  dom.btnEnableSim.addEventListener('click', enableSimulationMode);
  dom.consentCheckbox.addEventListener('change', updateStartButton);
  dom.entryForm.addEventListener('submit', startExam);
  dom.btnPrev.addEventListener('click', () => goTo(state.currentIndex - 1));
  dom.btnNext.addEventListener('click', () => goTo(state.currentIndex + 1));
  dom.btnFinishOpen.addEventListener('click', openConfirmModal);
  dom.btnSidebarFinish.addEventListener('click', openConfirmModal);
  dom.btnCancelFinish.addEventListener('click', () => dom.modalConfirm.classList.add('hidden'));
  dom.btnConfirmFinish.addEventListener('click', () => finalizeExam('manual'));
  dom.btnReconnectCam.addEventListener('click', async () => {
    state.stream?.getTracks().forEach((t) => t.stop());
    if (await requestWebcam()) {
      dom.examVideo.srcObject = state.stream; dom.examVideo.play().catch(() => {});
      state.camLost = false; dom.modalCamLost.classList.add('hidden'); logProctor('webcam_reconnected');
    }
  });
  dom.btnDownloadJson.addEventListener('click', downloadJson);
  dom.btnRestart.addEventListener('click', resetApp);
  window.addEventListener('beforeunload', (e) => {
    if (state.phase === 'exam' || finalizing) { e.preventDefault(); e.returnValue = ''; }
  });
  document.addEventListener('visibilitychange', () => {
    if (state.phase !== 'exam') return;
    if (document.hidden) {
      state.tabSwitches++; dom.tabSwitchCount.textContent = String(state.tabSwitches);
      logProctor('tab_hidden', `Total: ${state.tabSwitches}`); showToast('Saída de aba registrada.', 'warning');
    } else { logProctor('tab_visible'); }
  });
  document.addEventListener('keydown', (e) => {
    if (state.phase !== 'exam' || ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (!dom.modalConfirm.classList.contains('hidden') || !dom.modalCamLost.classList.contains('hidden')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const q = QUESTIONS[state.currentIndex];
    const key = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if (q.type === 'closed' && Object.keys(q.options).includes(key)) selectAnswer(q, key);
    if (e.key === 'ArrowRight') goTo(state.currentIndex + 1);
    if (e.key === 'ArrowLeft') goTo(state.currentIndex - 1);
  });
  updateStartButton(); icons();
})();
