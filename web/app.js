// ---------- elements ----------
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const cameraInput = document.getElementById('camera-input');
const fileNameDisplay = document.getElementById('file-name-display');
const fileNameSpan = document.getElementById('file-name');
const submitBtn = document.getElementById('submit-btn');
const uploadForm = document.getElementById('upload-form');
const homeView = document.getElementById('home-view');
const processingView = document.getElementById('processing-view');
const workspaceView = document.getElementById('workspace-view');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');
const evidenceModal = document.getElementById('evidence-modal');
const langSelect = document.getElementById('language');

// ---------- state ----------
let selectedFile = null;
let currentDocId = null;
let currentLanguage = 'English';
let currentTTSLang = 'en-IN';
let evidenceStore = [];

// ---------- translations ----------
const T = {
  English: {
    reading: 'Reading your document...', extractingInit: 'Extracting text and verifying evidence.',
    transcribing: 'Extracting text...', analysing: 'Generating summary and risks...',
    validating: 'Verifying source evidence...',
    uploading: 'Uploading...', explainBtn: 'Explain Document',
    badFile: 'Please select a valid PDF, JPG, or PNG file.', bigFile: 'File is larger than 8 MB.',
    summary: 'Summary', facts: 'Key Facts', risks: 'Risks & Attention', checklist: 'Action Checklist',
    readAloud: 'Read Aloud', stop: 'Stop', listen: 'Listen', tapVerify: 'Tap to verify source',
    why: 'Why it matters', suggestion: 'Suggestion', aiSuggestion: 'AI suggestion (not from the document)',
    noFacts: 'No facts found.', noRisks: 'No risks found.', noChecklist: 'No checklist items.',
    page: 'Page', pageUnknown: 'Page unknown', error: 'Error', tryAgain: 'Try Again',
    greeting: "Hello! I've read this document. Ask me anything and I'll answer using exact lines from it.",
    placeholder: 'Ask a question...', failed: 'Could not connect. Please try again.',
    lostConn: 'Connection lost while processing. Please try again.',
    micError: 'Could not hear you. Please try again or type your question.',
    audioFail: 'Audio is not available right now.',
    abstainNote: '',
    deleteAll: 'Delete everything',
    deleteConfirm: 'Delete everything? This removes your uploaded document, results and chat from this app. It cannot be undone.',
    deleted: 'Everything was deleted from this app.', deleteFail: 'Could not delete. Please try again.',
    disclaimer: 'DOC MITRA provides document explanations for informational purposes only. It does not provide legal, financial, or medical advice. Please consult a qualified professional for important decisions.',
    kinds: { amount: 'Amount', deadline: 'Deadline', obligation: 'Obligation', consequence: 'Consequence' },
    att: { high: 'High', medium: 'Medium', low: 'Low' },
    starters: ['What are the important dates?', 'How much do I have to pay?', 'What should I be careful about?'],
    // New UI localization keys
    newDoc: 'New Document', navWorkspace: 'Workspace', navRecent: 'Recent Docs', navSettings: 'Settings',
    navHome: 'Home', navChat: 'Chat', privacyBadge: 'Privacy First',
    privacyText: 'Documents are processed temporarily. No permanent storage.',
    heroTitle1: 'Understand any document', heroTitle2: 'in your language.',
    heroSub: 'Upload a rental agreement, bank statement, or official notice. Get a plain-language explanation with verified proof.',
    uploadFile: 'Upload File', uploadLimit: 'PDF, JPG, or PNG (Max 8MB)',
    scanDoc: 'Scan Document', scanDesc: 'Use your camera to scan',
    language: 'Language', simpleWords: 'Simple words',
    modalTitle: 'Source Evidence', chatTitle: 'DOC MITRA Assistant', chatStatus: '● Grounded in Source',
    chatGreeting: "Hello! I've analyzed this document. Ask me anything, and I'll give you answers with exact quotes.",
    chatPlaceholder: 'Ask a question...'
  },
  Telugu: {
    reading: 'మీ పత్రాన్ని చదువుతున్నాం...', extractingInit: 'పత్రంలోని వచనాన్ని తీస్తున్నాం...',
    transcribing: 'పత్రంలోని వచనాన్ని తీస్తున్నాం...', analysing: 'సారాంశం, జాగ్రత్తలు తయారు చేస్తున్నాం...',
    validating: 'మూలంతో సరిచూస్తున్నాం...',
    uploading: 'అప్‌లోడ్ అవుతోంది...', explainBtn: 'పత్రాన్ని వివరించు',
    badFile: 'దయచేసి సరైన PDF, JPG లేదా PNG ఫైల్ ఎంచుకోండి.', bigFile: 'ఫైల్ 8 MB కంటే పెద్దది.',
    summary: 'సారాంశం', facts: 'ముఖ్యమైన విషయాలు', risks: 'జాగ్రత్తగా చూడాల్సినవి', checklist: 'చేయవలసిన పనులు',
    readAloud: 'చదివి వినిపించు', stop: 'ఆపు', listen: 'వినండి', tapVerify: 'మూలం చూడటానికి నొక్కండి',
    why: 'ఎందుకు ముఖ్యం', suggestion: 'సూచన', aiSuggestion: 'AI సూచన (పత్రంలో లేదు)',
    noFacts: 'విషయాలు కనబడలేదు.', noRisks: 'జాగ్రత్తగా చూడాల్సినవి ఏవీ కనబడలేదు.', noChecklist: 'చేయవలసిన పనులు లేవు.',
    page: 'పేజీ', pageUnknown: 'పేజీ తెలియదు', error: 'లోపం', tryAgain: 'మళ్లీ ప్రయత్నించండి',
    greeting: 'నమస్కారం! ఈ పత్రాన్ని చదివాను. ఏదైనా అడగండి, పత్రంలోని సరైన వాక్యంతో సమాధానం ఇస్తాను.',
    placeholder: 'ప్రశ్న అడగండి...', failed: 'కనెక్ట్ కాలేదు. మళ్లీ ప్రయత్నించండి.',
    lostConn: 'ప్రాసెస్ చేస్తుండగా కనెక్షన్ తెగిపోయింది. మళ్లీ ప్రయత్నించండి.',
    micError: 'మీ మాట వినబడలేదు. మళ్లీ ప్రయత్నించండి లేదా ప్రశ్న టైప్ చేయండి.',
    audioFail: 'ఇప్పుడు ఆడియో అందుబాటులో లేదు.',
    abstainNote: 'పత్రంలో ఈ సమాచారం లేదు.',
    deleteAll: 'అన్నీ తొలగించు',
    deleteConfirm: 'అన్నీ తొలగించాలా? మీ పత్రం, ఫలితాలు, చాట్ ఈ యాప్ నుండి తొలగిపోతాయి. దీన్ని వెనక్కి తీసుకోలేరు.',
    deleted: 'ఈ యాప్ నుండి అన్నీ తొలగించబడ్డాయి.', deleteFail: 'తొలగించలేకపోయాం. మళ్లీ ప్రయత్నించండి.',
    disclaimer: 'DOC MITRA ఇచ్చే వివరణలు కేవలం సమాచారం కోసమే. ఇవి న్యాయ, ఆర్థిక లేదా వైద్య సలహా కావు. ముఖ్యమైన నిర్ణయాలకు ముందు తగిన నిపుణుడిని సంప్రదించండి.',
    kinds: { amount: 'మొత్తం', deadline: 'గడువు', obligation: 'బాధ్యత', consequence: 'పరిణామం' },
    att: { high: 'ఎక్కువ', medium: 'మధ్యస్థం', low: 'తక్కువ' },
    starters: ['ముఖ్యమైన తేదీలు ఏవి?', 'నేను ఎంత చెల్లించాలి?', 'జాగ్రత్తగా చూడాల్సినవి ఏవి?'],
    // New UI localization keys
    newDoc: 'కొత్త పత్రం', navWorkspace: 'వర్క్‌స్పేస్', navRecent: 'ఇటీవలి పత్రాలు', navSettings: 'సెట్టింగ్‌లు',
    navHome: 'హోమ్', navChat: 'చాట్', privacyBadge: 'గోప్యత ముఖ్యం',
    privacyText: 'పత్రాలు తాత్కాలికంగా ప్రాసెస్ చేయబడతాయి. శాశ్వత నిల్వ ఉండదు.',
    heroTitle1: 'ఏదైనా పత్రాన్ని అర్థం చేసుకోండి', heroTitle2: 'మీ భాషలో.',
    heroSub: 'అద్దె ఒప్పందం, బ్యాంక్ స్టేట్‌మెంట్ లేదా అధికారిక నోటీసును అప్‌లోడ్ చేయండి. ధృవీకరించబడిన రుజువుతో సరళమైన వివరణ పొందండి.',
    uploadFile: 'ఫైల్ అప్‌లోడ్ చేయి', uploadLimit: 'PDF, JPG, లేదా PNG (గరిష్టంగా 8MB)',
    scanDoc: 'పత్రాన్ని స్కాన్ చేయి', scanDesc: 'స్కాన్ చేయడానికి మీ కెమెరాను ఉపయోగించండి',
    language: 'భాష', simpleWords: 'సరళమైన పదాలు',
    modalTitle: 'మూల రుజువు', chatTitle: 'DOC MITRA సహాయకుడు', chatStatus: '● మూలంతో అనుసంధానించబడింది',
    chatGreeting: 'నమస్కారం! ఈ పత్రాన్ని విశ్లేషించాను. ఏదైనా అడగండి, ఖచ్చితమైన కోట్లతో సమాధానం ఇస్తాను.',
    chatPlaceholder: 'ప్రశ్న అడగండి...'
  }
};

const t = (k) => (T[currentLanguage] || T.English)[k];
const tk = (grp, k) => { const g = (T[currentLanguage] || T.English)[grp]; return (g && g[k]) || k; };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- static UI localization ----------
function applyStatic() {
    const langData = T[currentLanguage] || T.English;
    
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (langData[key]) el.textContent = langData[key];
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (langData[key]) el.placeholder = langData[key];
    });
}

function setLang(lang) {
    currentLanguage = lang === 'Telugu' ? 'Telugu' : 'English';
    currentTTSLang = currentLanguage === 'Telugu' ? 'te-IN' : 'en-IN';
    applyStatic();
}
setLang(langSelect.value);
langSelect.addEventListener('change', () => setLang(langSelect.value));

// ---------- file selection ----------
function handleFileSelect(file) {
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!validTypes.includes(file.type)) return alert(t('badFile'));
    if (file.size > 8 * 1024 * 1024) return alert(t('bigFile'));
    selectedFile = file;
    fileNameSpan.textContent = file.name;
    fileNameDisplay.style.display = 'flex';
    submitBtn.disabled = false;
    dropZone.style.borderColor = 'var(--indigo)';
}

dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.style.background = 'var(--indigo-light)'; });
dropZone.addEventListener('dragleave', () => { dropZone.style.background = 'var(--bg)'; });
dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.background = 'var(--bg)';
    if (e.dataTransfer.files.length) handleFileSelect(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', (e) => { if (e.target.files.length) handleFileSelect(e.target.files[0]); });
cameraInput.addEventListener('change', (e) => { if (e.target.files.length) handleFileSelect(e.target.files[0]); });

function resetSubmit() {
    submitBtn.innerHTML = `<span data-i18n="explainBtn">${t('explainBtn')}</span> <span class="material-symbols-rounded">arrow_forward</span>`;
    submitBtn.disabled = false;
}

// ---------- upload ----------
uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    setLang(langSelect.value);
    submitBtn.textContent = t('uploading');
    submitBtn.disabled = true;
    if (window.currentAudio) window.currentAudio.pause();

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('language', currentLanguage);
    formData.append('simple', document.getElementById('simple-mode').checked);

    try {
        const res = await fetch('/api/documents', { method: 'POST', body: formData });
        if (!res.ok) {
            let msg = 'Upload failed';
            try { const j = await res.json(); msg = String(j.detail || msg); } catch (_) {}
            throw new Error(msg);
        }
        const data = await res.json();
        currentDocId = data.doc_id;
        homeView.classList.remove('active-view');
        processingView.classList.add('active-view');
        processingView.innerHTML = `
            <div style="text-align:center; margin-top:100px;">
                <div class="icon-circle animate-pulse" style="width:80px;height:80px; margin:0 auto 24px; background:var(--indigo-light);">
                    <span class="material-symbols-rounded" style="font-size:40px; color:var(--indigo);">auto_awesome</span>
                </div>
                <h2 class="animate-fade-up">${t('reading')}</h2>
                <p class="animate-fade-up" id="process-stage" style="color: var(--slate-500); margin-top:8px;">${t('extractingInit')}</p>
            </div>`;
        pollStatus(currentDocId);
    } catch (err) {
        alert(err.message);
        resetSubmit();
    }
});

function showProcessError(msg) {
    processingView.innerHTML = `<h2 style="color: var(--rose); text-align:center; margin-top:100px;">${t('error')}</h2><p style="text-align:center;">${esc(msg)}</p><button class="btn btn-primary" style="margin:20px auto; display:block;" onclick="window.location.reload()">${t('tryAgain')}</button>`;
}

function pollStatus(docId) {
    const stageText = document.getElementById('process-stage');
    const interval = setInterval(async () => {
        try {
            const res = await fetch(`/api/documents/${docId}`);
            const data = await res.json();
            if (data.stage === 'transcribing') stageText.textContent = t('transcribing');
            else if (data.stage === 'analysing') stageText.textContent = t('analysing');
            else if (data.stage === 'validating') stageText.textContent = t('validating');
            if (data.status === 'ready') {
                clearInterval(interval);
                showWorkspace(data.analysis);
            } else if (data.status === 'error') {
                clearInterval(interval);
                showProcessError(data.error_message);
            }
        } catch (err) {
            clearInterval(interval);
            showProcessError(t('lostConn'));
        }
    }, 3000);
}

// ---------- read aloud (server-side TTS) ----------
function speakText(text, btnElement) {
    if (window.currentAudio) { window.currentAudio.pause(); window.currentAudio.currentTime = 0; }
    const langCode = currentTTSLang.split('-')[0];
    const audio = new Audio(`/api/tts?text=${encodeURIComponent(text)}&lang=${langCode}`);
    window.currentAudio = audio;
    if (btnElement) {
        const originalHtml = btnElement.innerHTML;
        const restore = () => { btnElement.innerHTML = originalHtml; btnElement.onclick = () => speakText(text, btnElement); };
        audio.onplay = () => {
            btnElement.innerHTML = '<span class="material-symbols-rounded">volume_off</span> ' + t('stop');
            btnElement.onclick = (e) => { e.preventDefault(); audio.pause(); restore(); };
        };
        audio.onended = restore;
        audio.onerror = () => { restore(); alert(t('audioFail')); };
    }
    audio.play().catch(() => alert(t('audioFail')));
}

// ---------- workspace ----------
function showWorkspace(analysis) {
    processingView.classList.remove('active-view');
    workspaceView.classList.add('active-view');
    evidenceStore = [];
    const isTe = currentLanguage === 'Telugu' ? 'te-text' : '';
    const evLink = (ev) => {
        const e = ev && ev[0];
        if (!e) return '';
        evidenceStore.push({ page: e.page, quote: e.quote });
        return `onclick="showEvidenceAt(${evidenceStore.length - 1})"`;
    };

    const factsHtml = analysis.facts.map(f => `
        <div class="fact-card ${isTe}">
            <div class="fact-kind">${esc(tk('kinds', String(f.kind).toLowerCase()))}</div>
            <div class="fact-value">${esc(f.value)}</div>
            <div class="fact-label">${esc(f.label)}</div>
        </div>`).join('') || `<p>${t('noFacts')}</p>`;

    const risksHtml = analysis.risks.map(r => {
        const a = String(r.attention).toLowerCase();
        const att = ['high', 'medium', 'low'].includes(a) ? a : 'low';
        const link = evLink(r.evidence);
        return `
        <div class="risk-card ${att} ${isTe}">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
                <div style="font-weight:600; font-size:1.1rem;">${esc(r.clause_type)}</div>
                <div class="badge badge-${att}">${esc(tk('att', att))}</div>
            </div>
            <div class="risk-quote" ${link}>"${esc(r.clause_says)}"${link ? `<span style="font-size:0.75rem; color:var(--indigo); display:block; margin-top:8px;">🔍 ${t('tapVerify')}</span>` : ''}</div>
            <div style="font-size:0.95rem; color:var(--ink); margin-bottom:8px;"><strong>${t('why')}:</strong> ${esc(r.why_it_matters)}</div>
            ${r.suggested_question ? `<div style="font-size:0.85rem; color:var(--indigo);"><strong>${t('suggestion')}:</strong> ${esc(r.suggested_question)}</div>` : ''}
        </div>`;
    }).join('') || `<p>${t('noRisks')}</p>`;

    const checklistHtml = analysis.checklist.map(c => {
        const isDoc = c.origin === 'document';
        return `
        <label class="checklist-item ${!isDoc ? 'suggestion' : ''} ${isTe}">
            <input type="checkbox" onchange="this.parentElement.style.opacity = this.checked ? 0.5 : 1;">
            <div>
                <div style="font-weight:500;">${esc(c.task)}</div>
                ${c.due ? `<div style="font-size:0.8rem; color:var(--slate-500); margin-top:4px;">📅 ${esc(c.due)}</div>` : ''}
                ${!isDoc ? `<div style="font-size:0.8rem; color:var(--saffron); margin-top:4px;">${t('aiSuggestion')}</div>` : ''}
            </div>
        </label>`;
    }).join('') || `<p>${t('noChecklist')}</p>`;

    document.getElementById('insights-pane').innerHTML = `
        <div class="card animate-fade-up" style="margin-bottom: 24px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px;">
                <h2 class="section-title" style="margin:0;">📋 ${t('summary')}</h2>
                <button class="tts-btn" onclick="speakText(document.getElementById('summary-text').innerText, this)">
                    <span class="material-symbols-rounded">volume_up</span> ${t('readAloud')}
                </button>
            </div>
            <p id="summary-text" style="font-size: 1.05rem; line-height: 1.7; color: var(--ink);" class="${isTe}">${esc(analysis.summary)}</p>
        </div>
        <div class="animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.1s;">
            <h2 class="section-title">🔑 ${t('facts')}</h2>
            <div class="facts-grid">${factsHtml}</div>
        </div>
        <div class="animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.2s;">
            <h2 class="section-title">⚠️ ${t('risks')}</h2>
            ${risksHtml}
        </div>
        <div class="animate-fade-up" style="animation-delay: 0.3s;">
            <h2 class="section-title">📌 ${t('checklist')}</h2>
            <div>${checklistHtml}</div>
        </div>`;
    
    // Call chat intro from chat.js
    if (typeof renderChatIntro === 'function') {
        renderChatIntro();
    }
}

// ---------- evidence modal ----------
function showEvidence(page, quote) {
    document.getElementById('modal-page').textContent = page ? `${t('page')} ${page}` : t('pageUnknown');
    document.getElementById('modal-quote').textContent = `"${quote}"`;
    evidenceModal.style.display = 'flex';
}
function showEvidenceAt(i) {
    const e = evidenceStore[i];
    if (e) showEvidence(e.page, e.quote);
}
evidenceModal.addEventListener('click', (e) => { if (e.target === evidenceModal) evidenceModal.style.display = 'none'; });