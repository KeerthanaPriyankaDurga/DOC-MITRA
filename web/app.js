// DOC MITRA — Full Frontend Logic (Step 5 - Final)

const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const fileNameDisplay = document.getElementById('file-name-display');
const fileNameSpan = document.getElementById('file-name');
const submitBtn = document.getElementById('submit-btn');
const uploadForm = document.getElementById('upload-form');
const homeView = document.getElementById('home-view');
const processingView = document.getElementById('processing-view');
const workspaceView = document.getElementById('workspace-view');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatMessages = document.getElementById('chat-messages');
const evidenceModal = document.getElementById('evidence-modal');

let selectedFile = null;
let currentDocId = null;
let currentLanguage = 'English';

// 1. File Upload UI
function handleFileSelect(file) {
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) return alert('Please select a valid PDF, JPG, or PNG file.');
    if (file.size > 8 * 1024 * 1024) return alert('File is larger than 8 MB.');
    selectedFile = file;
    fileNameSpan.textContent = file.name;
    fileNameDisplay.style.display = 'block';
    submitBtn.disabled = false;
    dropZone.querySelector('h3').textContent = "File ready";
    dropZone.querySelector('p').textContent = "Click to change file";
    dropZone.style.borderColor = 'var(--indigo)';
}

dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.style.background = 'var(--indigo-light)'; });
dropZone.addEventListener('dragleave', () => { dropZone.style.background = 'var(--bg)'; });
dropZone.addEventListener('drop', (e) => { e.preventDefault(); dropZone.style.background = 'var(--bg)'; if (e.dataTransfer.files.length) handleFileSelect(e.dataTransfer.files[0]); });
fileInput.addEventListener('change', (e) => { if (e.target.files.length) handleFileSelect(e.target.files[0]); });

// 2. Submit Document
uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    currentLanguage = document.getElementById('language').value;
    submitBtn.textContent = 'Uploading...';
    submitBtn.disabled = true;

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('language', currentLanguage);
    formData.append('simple', document.getElementById('simple-mode').checked);

    try {
        const res = await fetch('/api/documents', { method: 'POST', body: formData });
        if (!res.ok) throw new Error((await res.json()).detail || 'Upload failed');
        const data = await res.json();
        
        currentDocId = data.doc_id;
        homeView.style.display = 'none';
        processingView.style.display = 'block';
        processingView.innerHTML = `<div style="font-size: 3rem; margin-bottom: 20px;" class="animate-fade-up">📄</div>
            <h2 class="animate-fade-up">Processing your document...</h2>
            <p class="animate-fade-up" id="process-stage" style="color: var(--slate-500);">Reading pages...</p>`;
        
        pollStatus(currentDocId);
    } catch (err) {
        alert(err.message);
        submitBtn.textContent = 'Explain my document';
        submitBtn.disabled = false;
    }
});

// 3. Poll Backend
function pollStatus(docId) {
    const stageText = document.getElementById('process-stage');
    const interval = setInterval(async () => {
        try {
            const res = await fetch(`/api/documents/${docId}`);
            const data = await res.json();
            
            if (data.stage === 'transcribing') stageText.textContent = "Reading the document text...";
            else if (data.stage === 'analysing') stageText.textContent = "Explaining in your language...";
            else if (data.stage === 'validating') stageText.textContent = "Checking evidence...";
            
            if (data.status === 'ready') {
                clearInterval(interval);
                showWorkspace(data.analysis);
            } else if (data.status === 'error') {
                clearInterval(interval);
                processingView.innerHTML = `<h2 style="color: var(--rose);">Error</h2><p>${data.error_message}</p><button class="btn btn-primary" onclick="window.location.reload()">Try Again</button>`;
            }
        } catch (err) { clearInterval(interval); }
    }, 3000);
}

// 4. Render Workspace
function showWorkspace(analysis) {
    processingView.style.display = 'none';
    workspaceView.style.display = 'block';
    const isTe = currentLanguage === 'Telugu' ? 'te-text' : '';

    // Facts
    let factsHtml = analysis.facts.map(f => `
        <div class="fact-card ${isTe}">
            <div class="fact-kind">${f.kind}</div>
            <div class="fact-value">${f.value}</div>
            <div class="fact-label">${f.label}</div>
        </div>
    `).join('') || '<p>No facts found.</p>';

    // Risks
    let risksHtml = analysis.risks.map(r => `
        <div class="risk-card ${r.attention} ${isTe}">
            <div class="risk-header">
                <div class="risk-title">${r.clause_type}</div>
                <div class="badge badge-${r.attention}">${r.attention}</div>
            </div>
            <div class="risk-quote" onclick="showEvidence('${r.evidence[0]?.page}', '${r.evidence[0]?.quote.replace(/'/g, "\\'")}')">
                "${r.clause_says}" <span style="font-size: 0.75rem; color: var(--indigo); display: block; margin-top: 8px;">Click to view source</span>
            </div>
            <div class="risk-why"><strong>Why it matters:</strong> ${r.why_it_matters}</div>
            ${r.suggested_question ? `<div style="font-size: 0.85rem; color: var(--indigo);"><strong>Suggestion:</strong> ${r.suggested_question}</div>` : ''}
        </div>
    `).join('') || '<p>No risks found.</p>';

    // Missing
    let missingHtml = analysis.missing.map(m => `
        <div class="risk-card low ${isTe}" style="border-left-color: var(--slate-400);">
            <div class="risk-title" style="font-size: 1rem;">${m.term}</div>
            <div class="risk-why" style="font-size: 0.9rem; margin-top: 8px;">${m.why_it_matters}</div>
        </div>
    `).join('') || '<p>No missing terms found.</p>';

    // Checklist
    let checklistHtml = analysis.checklist.map((c, i) => {
        const isDoc = c.origin === 'document';
        return `
        <label class="checklist-item ${!isDoc ? 'suggestion' : ''} ${isTe}">
            <input type="checkbox" onchange="this.parentElement.style.opacity = this.checked ? 0.5 : 1;">
            <div>
                <div style="font-weight: 500; text-decoration: ${!isDoc ? 'none' : 'inherit'};">${c.task}</div>
                ${c.due ? `<div style="font-size: 0.8rem; color: var(--slate-500); margin-top: 4px;">📅 ${c.due}</div>` : ''}
                ${!isDoc ? `<div style="font-size: 0.8rem; color: var(--saffron); margin-top: 4px;">AI Suggestion</div>` : ''}
            </div>
        </label>`;
    }).join('') || '<p>No checklist items.</p>';

    // Inject
    document.getElementById('insights-pane').innerHTML = `
        <div class="card animate-fade-up" style="margin-bottom: 24px;">
            <h2 class="section-title">📋 Summary</h2>
            <p style="font-size: 1.05rem; line-height: 1.7; color: var(--ink);" class="${isTe}">${analysis.summary}</p>
        </div>
        <div class="animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.1s;">
            <h2 class="section-title">🔑 Key Facts</h2>
            <div class="facts-grid">${factsHtml}</div>
        </div>
        <div class="animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.2s;">
            <h2 class="section-title">⚠️ Risks & Attention</h2>
            ${risksHtml}
        </div>
        <div class="animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.3s;">
            <h2 class="section-title">📌 What to do next</h2>
            <div>${checklistHtml}</div>
        </div>
        <div class="animate-fade-up" style="animation-delay: 0.4s;">
            <h2 class="section-title">❓ Missing Information</h2>
            ${missingHtml}
        </div>
    `;
}

// 5. Evidence Modal
function showEvidence(page, quote) {
    document.getElementById('modal-page').textContent = page ? `Page ${page}` : 'Page unknown';
    document.getElementById('modal-quote').textContent = `"${quote}"`;
    evidenceModal.style.display = 'flex';
}

// 6. Chat Logic
async function sendChat() {
    const q = chatInput.value.trim();
    if (!q || !currentDocId) return;

    // Add user message
    chatMessages.innerHTML += `<div class="msg-user">${q}</div>`;
    chatInput.value = '';
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Add loading
    const loadingId = 'load-' + Date.now();
    chatMessages.innerHTML += `<div class="msg-bot" id="${loadingId}">...</div>`;
    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {
        const res = await fetch(`/api/documents/${currentDocId}/ask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: q, language: currentLanguage })
        });
        const data = await res.json();
        
        document.getElementById(loadingId).remove();
        const isTe = currentLanguage === 'Telugu' ? 'te-text' : '';

        let botHtml = '';
        if (data.abstained) {
            botHtml = `<div class="msg-bot" style="color: var(--rose); font-style: italic;">${data.answer}</div>`;
        } else {
            let quotes = data.evidence.map(e => 
                `<div class="msg-quote" onclick="showEvidence('${e.page}', '${e.quote.replace(/'/g, "\\'")}')">"${e.quote}" (Page ${e.page})</div>`
            ).join('');
            botHtml = `<div class="msg-bot ${isTe}">${data.answer}${quotes}</div>`;
        }
        
        chatMessages.innerHTML += botHtml;
        chatMessages.scrollTop = chatMessages.scrollHeight;
    } catch (err) {
        document.getElementById(loadingId).remove();
        chatMessages.innerHTML += `<div class="msg-bot" style="color: var(--rose);">Failed to connect.</div>`;
    }
}

chatSend.addEventListener('click', sendChat);
chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendChat(); });