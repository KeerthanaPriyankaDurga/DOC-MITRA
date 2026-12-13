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
const chatSend = document.getElementById('chat-send');
const chatMessages = document.getElementById('chat-messages');
const evidenceModal = document.getElementById('evidence-modal');

let selectedFile = null;
let currentDocId = null;
let currentLanguage = 'English';
let currentTTSLang = 'en-IN';

function handleFileSelect(file) {
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!validTypes.includes(file.type)) return alert('Please select a valid PDF, JPG, or PNG file.');
    if (file.size > 8 * 1024 * 1024) return alert('File is larger than 8 MB.');
    
    selectedFile = file;
    fileNameSpan.textContent = file.name;
    fileNameDisplay.style.display = 'flex';
    submitBtn.disabled = false;
    dropZone.style.borderColor = 'var(--indigo)';
}

dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.style.background = 'var(--indigo-light)'; });
dropZone.addEventListener('dragleave', () => { dropZone.style.background = 'var(--bg)'; });
dropZone.addEventListener('drop', (e) => { e.preventDefault(); dropZone.style.background = 'var(--bg)'; if (e.dataTransfer.files.length) handleFileSelect(e.dataTransfer.files[0]); });
fileInput.addEventListener('change', (e) => { if (e.target.files.length) handleFileSelect(e.target.files[0]); });
cameraInput.addEventListener('change', (e) => { if (e.target.files.length) handleFileSelect(e.target.files[0]); });

uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    currentLanguage = document.getElementById('language').value;
    if (currentLanguage === 'Telugu') currentTTSLang = 'te-IN';
    else if (currentLanguage === 'Hindi') currentTTSLang = 'hi-IN';
    else currentTTSLang = 'en-IN';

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
        homeView.classList.remove('active-view');
        processingView.classList.add('active-view');
        processingView.innerHTML = `
            <div style="text-align:center; margin-top:100px;">
                <div class="icon-circle animate-pulse" style="width:80px;height:80px; margin:0 auto 24px; background:var(--indigo-light);">
                    <span class="material-symbols-rounded" style="font-size:40px; color:var(--indigo);">auto_awesome</span>
                </div>
                <h2 class="animate-fade-up">Reading your document...</h2>
                <p class="animate-fade-up" id="process-stage" style="color: var(--slate-500); margin-top:8px;">Extracting text and verifying evidence.</p>
            </div>`;
        
        pollStatus(currentDocId);
    } catch (err) {
        alert(err.message);
        submitBtn.textContent = 'Explain Document';
        submitBtn.disabled = false;
    }
});

function pollStatus(docId) {
    const stageText = document.getElementById('process-stage');
    const interval = setInterval(async () => {
        try {
            const res = await fetch(`/api/documents/${docId}`);
            const data = await res.json();
            
            if (data.stage === 'transcribing') stageText.textContent = "Extracting text...";
            else if (data.stage === 'analysing') stageText.textContent = "Generating summary and risks...";
            else if (data.stage === 'validating') stageText.textContent = "Verifying source evidence...";
            
            if (data.status === 'ready') {
                clearInterval(interval);
                showWorkspace(data.analysis);
            } else if (data.status === 'error') {
                clearInterval(interval);
                processingView.innerHTML = `<h2 style="color: var(--rose); text-align:center; margin-top:100px;">Error</h2><p style="text-align:center;">${data.error_message}</p><button class="btn btn-primary" style="margin:20px auto; display:block;" onclick="window.location.reload()">Try Again</button>`;
            }
        } catch (err) { clearInterval(interval); }
    }, 3000);




}



function speakText(text, btnElement) {
    if (window.currentAudio) {
        window.currentAudio.pause();
        window.currentAudio.currentTime = 0;
    }
    
    const langCode = currentTTSLang.split('-')[0];
    const url = `/api/tts?text=${encodeURIComponent(text)}&lang=${langCode}`;
    
    const audio = new Audio(url);
    window.currentAudio = audio;
    
    if (btnElement) {
        const originalHtml = btnElement.innerHTML;
        audio.onplay = () => { 
            btnElement.innerHTML = '<span class="material-symbols-rounded">volume_off</span> Stop'; 
            btnElement.onclick = (e) => { e.preventDefault(); audio.pause(); }; 
        };
        audio.onended = () => { 
            btnElement.innerHTML = originalHtml; 
            btnElement.onclick = () => speakText(text, btnElement); 
        };
    }
    
    audio.play().catch(e => {
        console.error("Audio play failed:", e);
    });
}

// function speakText(text, btnElement) {
//     window.speechSynthesis.cancel(); 
    
//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.lang = currentTTSLang;
//     utterance.rate = 0.9; 

//     let voices = window.speechSynthesis.getVoices();
    
//     const playVoice = () => {
//         voices = window.speechSynthesis.getVoices();
//         const voice = voices.find(v => v.lang === currentTTSLang) || 
//                       voices.find(v => v.lang.includes(currentTTSLang.split('-')[0]));
        
//         if (voice) {
//             utterance.voice = voice;
//         }
        
//         if (btnElement) {
//             const originalHtml = btnElement.innerHTML;
//             utterance.onstart = () => { 
//                 btnElement.innerHTML = '<span class="material-symbols-rounded">volume_off</span> Stop'; 
//                 btnElement.onclick = (e) => { e.preventDefault(); window.speechSynthesis.cancel(); }; 
//             };
//             utterance.onend = () => { 
//                 btnElement.innerHTML = originalHtml; 
//                 btnElement.onclick = () => speakText(text, btnElement); 
//             };
//         }
        
//         window.speechSynthesis.speak(utterance);
//     };

//     if (voices.length === 0) {
//         window.speechSynthesis.onvoiceschanged = playVoice;
//     } else {
//         playVoice();
//     }
// }

function showWorkspace(analysis) {
    processingView.classList.remove('active-view');
    workspaceView.classList.add('active-view');
    const isTe = currentLanguage === 'Telugu' ? 'te-text' : '';

    let factsHtml = analysis.facts.map(f => `
        <div class="fact-card ${isTe}">
            <div class="fact-kind">${f.kind}</div>
            <div class="fact-value">${f.value}</div>
            <div class="fact-label">${f.label}</div>
        </div>
    `).join('') || '<p>No facts found.</p>';

    let risksHtml = analysis.risks.map(r => `
        <div class="risk-card ${r.attention} ${isTe}">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
                <div style="font-weight:600; font-size:1.1rem;">${r.clause_type}</div>
                <div class="badge badge-${r.attention}">${r.attention}</div>
            </div>
            <div class="risk-quote" onclick="showEvidence('${r.evidence[0]?.page}', '${r.evidence[0]?.quote.replace(/'/g, "\\'")}')">
                "${r.clause_says}" <span style="font-size:0.75rem; color:var(--indigo); display:block; margin-top:8px;">🔍 Tap to verify source</span>
            </div>
            <div style="font-size:0.95rem; color:var(--ink); margin-bottom:8px;"><strong>Why it matters:</strong> ${r.why_it_matters}</div>
            ${r.suggested_question ? `<div style="font-size:0.85rem; color:var(--indigo);"><strong>Suggestion:</strong> ${r.suggested_question}</div>` : ''}
        </div>
    `).join('') || '<p>No risks found.</p>';

    let checklistHtml = analysis.checklist.map((c, i) => {
        const isDoc = c.origin === 'document';
        return `
        <label class="checklist-item ${!isDoc ? 'suggestion' : ''} ${isTe}">
            <input type="checkbox" onchange="this.parentElement.style.opacity = this.checked ? 0.5 : 1;">
            <div>
                <div style="font-weight:500;">${c.task}</div>
                ${c.due ? `<div style="font-size:0.8rem; color:var(--slate-500); margin-top:4px;">📅 ${c.due}</div>` : ''}
                ${!isDoc ? `<div style="font-size:0.8rem; color:var(--saffron); margin-top:4px;">AI Suggestion</div>` : ''}
            </div>
        </label>`;
    }).join('') || '<p>No checklist items.</p>';

    document.getElementById('insights-pane').innerHTML = `
        <div class="card animate-fade-up" style="margin-bottom: 24px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px;">
                <h2 class="section-title" style="margin:0;">📋 Summary</h2>
                <button class="tts-btn" onclick="speakText(document.getElementById('summary-text').innerText, this)">
                    <span class="material-symbols-rounded">volume_up</span> Read Aloud
                </button>
            </div>
            <p id="summary-text" style="font-size: 1.05rem; line-height: 1.7; color: var(--ink);" class="${isTe}">${analysis.summary}</p>
        </div>

        <div class="animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.1s;">
            <h2 class="section-title">🔑 Key Facts</h2>
            <div class="facts-grid">${factsHtml}</div>
        </div>

        <div class="animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.2s;">
            <h2 class="section-title">⚠️ Risks & Attention</h2>
            ${risksHtml}
        </div>

        <div class="animate-fade-up" style="animation-delay: 0.3s;">
            <h2 class="section-title">📌 Action Checklist</h2>
            <div>${checklistHtml}</div>
        </div>
    `;
}

function showEvidence(page, quote) {
    document.getElementById('modal-page').textContent = page ? `Page ${page}` : 'Page unknown';
    document.getElementById('modal-quote').textContent = `"${quote}"`;
    evidenceModal.style.display = 'flex';
}

async function sendChat() {
    const q = chatInput.value.trim();
    if (!q || !currentDocId) return;

    chatMessages.innerHTML += `<div class="msg-user">${q}</div>`;
    chatInput.value = '';
    chatMessages.scrollTop = chatMessages.scrollHeight;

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

        if (data.abstained) {
            chatMessages.innerHTML += `<div class="msg-bot" style="color: var(--rose); font-style: italic;">${data.answer}</div>`;
        } else {
            let quotes = data.evidence.map(e => 
                `<div class="risk-quote" style="margin-top:8px; padding:8px;" onclick="showEvidence('${e.page}', '${e.quote.replace(/'/g, "\\'")}')">"${e.quote}" (Page ${e.page})</div>`
            ).join('');
            
            chatMessages.innerHTML += `
                <div class="msg-bot ${isTe}">
                    <div class="chat-answer-text" style="margin-bottom: 8px;">${data.answer}</div>
                    ${quotes}
                    <button class="tts-btn" onclick="speakText(this.parentElement.querySelector('.chat-answer-text').innerText, this)">
                        <span class="material-symbols-rounded">volume_up</span> Listen
                    </button>
                </div>`;
        }
        chatMessages.scrollTop = chatMessages.scrollHeight;
    } catch (err) {
        document.getElementById('loadingId').remove();
        chatMessages.innerHTML += `<div class="msg-bot" style="color: var(--rose);">Failed to connect.</div>`;
    }
}

const micBtn = document.getElementById('mic-btn');
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    
    micBtn.addEventListener('click', () => {
        recognition.lang = currentTTSLang;
        recognition.start();
        micBtn.classList.add('mic-active');
    });

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        chatInput.value = transcript;
        sendChat();
    };

    recognition.onend = () => {
        micBtn.classList.remove('mic-active');
    };
} else {
    micBtn.style.display = 'none'; 
}

chatSend.addEventListener('click', sendChat);
chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendChat(); });