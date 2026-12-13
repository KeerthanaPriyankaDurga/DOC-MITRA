// ---------- chat logic ----------
async function sendChat() {
    const q = chatInput.value.trim();
    if (!q || !currentDocId || !currentAnalysis || !workspaceView.classList.contains('active-view')) return;
    const requestDocId = currentDocId, requestEpoch = viewEpoch;
    const stillCurrent = () => requestDocId === currentDocId && requestEpoch === viewEpoch && workspaceView.classList.contains('active-view');
    
    const langClassMap = { 'Telugu': 'te-text', 'Hindi': 'hi-text', 'Tamil': 'ta-text', 'Kannada': 'kn-text' };
    const langClass = langClassMap[currentLanguage] || '';

    chatMessages.insertAdjacentHTML('beforeend', `<div class="msg-user">${esc(q)}</div>`);
    chatInput.value = '';
    
    const loadingId = 'load-' + Date.now();
    chatMessages.insertAdjacentHTML('beforeend', `
        <div class="msg-bot" id="${loadingId}">
            <span class="material-symbols-rounded animate-pulse" style="color: var(--gold);">more_horiz</span>
        </div>
    `);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {
        const res = await fetch(`/api/documents/${requestDocId}/ask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                question: q, 
                language: currentLanguage,
                simple: currentSimple
            })
        });
        const data = await res.json();
        document.getElementById(loadingId)?.remove();
        
        if (!stillCurrent()) return;
        if (res.status === 404) { recoverMissingDocument(requestDocId, requestEpoch); return; }
        if (!res.ok) throw new Error(String(data.detail || 'request failed'));

        if (data.abstained) {
            const abstentions = {English: "The document doesn't say.", Telugu: 'ఈ పత్రంలో ఆ విషయం చెప్పలేదు.', Hindi: 'दस्तावेज़ में यह नहीं बताया गया है।', Tamil: 'இந்த ஆவணத்தில் அது குறிப்பிடப்படவில்லை.', Kannada: 'ಈ ದಾಖಲೆಯಲ್ಲಿ ಅದನ್ನು ತಿಳಿಸಿಲ್ಲ.'};
            const note = t('abstainNote');
            chatMessages.insertAdjacentHTML('beforeend',
                `<div class="msg-bot ${langClass}" style="color: var(--rose); font-style: italic; border-left: 3px solid var(--rose);">
                    ${esc(abstentions[currentLanguage] || data.answer)}
                    ${note ? `<br><span style="font-size:0.8rem; opacity:0.8;">${esc(note)}</span>` : ''}
                </div>`);
        } else {
            const quotes = (data.evidence || []).map(e => {
                evidenceStore.push({ page: e.page, quote: e.quote });
                return `<div class="risk-quote" style="margin-top:12px; padding:10px; font-size: 0.85rem; border-left: 2px solid var(--gold);" onclick="showEvidenceAt(${evidenceStore.length - 1})">
                    "${esc(e.quote)}" <br><span style="font-size:0.75rem; color:var(--slate-500);">(${t('page')} ${esc(e.page)})</span>
                </div>`;
            }).join('');
            
            const msgId = 'msg-' + Date.now();
            const uniqueId = msgId + '-text';
            
            chatMessages.insertAdjacentHTML('beforeend', `
                <div class="msg-bot ${langClass}" id="${msgId}">
                    <div class="chat-answer-text" id="${uniqueId}" style="margin-bottom: 8px; line-height: 1.7;">${esc(data.answer)}</div>
                    ${quotes}
                    
                    <div style="display:flex; gap:12px; margin-top:12px; border-top: 1px solid var(--slate-200); padding-top: 10px;">
                        <button class="tts-btn" onclick="speakText(document.getElementById('${uniqueId}').innerText, this)" title="Read Aloud">
                            <span class="material-symbols-rounded" style="font-size:18px;">volume_up</span> ${t('listen')}
                        </button>
                        <button class="copy-btn" onclick="navigator.clipboard.writeText(document.getElementById('${uniqueId}').innerText); showToast('Copied to clipboard', 'success');" title="Copy">
                            <span class="material-symbols-rounded" style="font-size:18px;">content_copy</span>
                        </button>
                    </div>
                </div>`);
        }
    } catch (err) {
        document.getElementById(loadingId)?.remove();
        if (!stillCurrent()) return;
        chatMessages.insertAdjacentHTML('beforeend', `
            <div class="msg-bot" style="color: var(--rose); border-left: 3px solid var(--rose);">
                <span class="material-symbols-rounded" style="font-size:18px; vertical-align:middle;">error</span> 
                ${esc(err.message === 'Failed to fetch' ? t('failed') : (err.message || t('failed')))}
            </div>`);
    }
    
    chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior: 'smooth' });
}

// ---------- Render Chat Intro ----------
function renderChatIntro() {
    const langClassMap = { 'Telugu': 'te-text', 'Hindi': 'hi-text', 'Tamil': 'ta-text', 'Kannada': 'kn-text' };
    const langClass = langClassMap[currentLanguage] || '';
    
    chatInput.placeholder = t('chatPlaceholder');
    
    const starters = (T[currentLanguage] || T.English).starters || T.English.starters;
    const chips = starters.map(q =>
        `<button type="button" class="starter-chip" data-q="${esc(q)}" 
            style="background:var(--gold-glow);color:var(--gold);border:1px solid rgba(221,187,67,0.3);border-radius:999px;padding:8px 14px;cursor:pointer;font:inherit;font-size:0.85rem;margin-right:8px;margin-bottom:8px;transition:all 0.2s;text-align:left;">
            ${esc(q)}
        </button>`
    ).join('');
    
    chatMessages.innerHTML = `
        <div class="msg-bot ${langClass}" style="border-left: 3px solid var(--gold);">
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;">
                <span class="material-symbols-rounded" style="color:var(--gold);">smart_toy</span>
                <strong style="color:var(--gold);">${t('chatTitle')}</strong>
            </div>
            ${esc(t('chatGreeting'))}
        </div>
        <div style="display:flex;flex-wrap:wrap;margin-top:16px;">${chips}</div>
    `;
    
    chatMessages.querySelectorAll('.starter-chip').forEach(b => {
        b.addEventListener('mouseover', () => { b.style.background = 'rgba(221,187,67,0.3)'; b.style.transform = 'translateY(-2px)'; });
        b.addEventListener('mouseout', () => { b.style.background = 'var(--gold-glow)'; b.style.transform = 'translateY(0)'; });
        b.addEventListener('click', () => { chatInput.value = b.dataset.q; sendChat(); });
    });
}

// ---------- Delete Everything ----------
async function deleteEverything() {
    if (!confirm(t('deleteConfirm'))) return;
    
    try {
        const res = await fetch('/api/session', { method: 'DELETE' });
        if (!res.ok) throw new Error('delete failed');
        
        stopReading();
        viewEpoch++; currentDocId = null; currentAnalysis = null; evidenceStore = [];
        document.getElementById('insights-pane').replaceChildren(); chatMessages.replaceChildren();
        showView('home');
        
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('docmitra_') || key.startsWith('checklist_')) {
                localStorage.removeItem(key);
            }
        });
        
        showToast(t('deleted'), 'success');
        setTimeout(() => window.location.reload(), 1500);
    } catch (e) {
        showToast(t('deleteFail'), 'error');
    }
}

// ---------- Initialize Chat ----------
function initChat() {
    console.log("chat.js loaded");
    
    if (typeof showView === 'undefined' || typeof t === 'undefined') {
        setTimeout(initChat, 100);
        return;
    }

    const chatSendBtn = document.getElementById('chat-send');
    const chatInputEl = document.getElementById('chat-input');
    const micBtn = document.getElementById('mic-btn');

    if (chatSendBtn) chatSendBtn.addEventListener('click', sendChat);
    if (chatInputEl) {
        chatInputEl.addEventListener('keypress', (e) => { 
            if (e.key === 'Enter') { e.preventDefault(); sendChat(); }
        });
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR && micBtn) {
        const recognition = new SR();
        recognition.continuous = false;
        recognition.interimResults = true;
        let listening = false;

        micBtn.addEventListener('click', () => {
            if (listening) { recognition.stop(); return; }
            recognition.lang = currentTTSLang;
            try { recognition.start(); } catch (e) {}
        });

        recognition.onstart = () => { listening = true; micBtn.classList.add('mic-active'); };
        recognition.onresult = (event) => {
            let text = '';
            for (let i = 0; i < event.results.length; i++) text += event.results[i][0].transcript;
            if(chatInputEl) chatInputEl.value = text;
        };
        recognition.onerror = (e) => { 
            if (e.error !== 'aborted' && chatInputEl) {
                chatInputEl.placeholder = t('micError');
                setTimeout(() => { chatInputEl.placeholder = t('chatPlaceholder'); }, 3000);
            }
        };
        recognition.onend = () => { listening = false; micBtn.classList.remove('mic-active'); if(chatInputEl) chatInputEl.focus(); };
    } else if (micBtn) {
        micBtn.style.display = 'none';
    }

    document.querySelectorAll('[data-delete-all]').forEach(el =>
        el.addEventListener('click', (e) => { e.preventDefault(); deleteEverything(); })
    );
    

    if (typeof renderChatIntro === 'function') renderChatIntro();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChat);
} else {
    initChat();
}