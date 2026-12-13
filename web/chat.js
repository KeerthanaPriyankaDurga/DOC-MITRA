// ---------- chat ----------
async function sendChat() {
    const q = chatInput.value.trim();
    if (!q || !currentDocId) return;
    
    const langClassMap = { 'Telugu': 'te-text', 'Hindi': 'hi-text', 'Tamil': 'ta-text', 'Kannada': 'kn-text' };
    const langClass = langClassMap[currentLanguage] || '';

    chatMessages.insertAdjacentHTML('beforeend', `<div class="msg-user">${esc(q)}</div>`);
    chatInput.value = '';
    
    const loadingId = 'load-' + Date.now();
    chatMessages.insertAdjacentHTML('beforeend', `<div class="msg-bot" id="${loadingId}"><span class="material-symbols-rounded animate-pulse">more_horiz</span></div>`);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {
        const res = await fetch(`/api/documents/${currentDocId}/ask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: q, language: currentLanguage })
        });
        const data = await res.json();
        document.getElementById(loadingId)?.remove();
        
        if (!res.ok) throw new Error(String(data.detail || 'request failed'));

        if (data.abstained) {
            const note = t('abstainNote');
            chatMessages.insertAdjacentHTML('beforeend',
                `<div class="msg-bot ${langClass}" style="color: var(--rose); font-style: italic;">${esc(data.answer)}${note ? `<br><span style="font-size:0.8rem">${esc(note)}</span>` : ''}</div>`);
        } else {
            const quotes = (data.evidence || []).map(e => {
                evidenceStore.push({ page: e.page, quote: e.quote });
                return `<div class="risk-quote" style="margin-top:12px; padding:10px; font-size: 0.85rem;" onclick="showEvidenceAt(${evidenceStore.length - 1})">"${esc(e.quote)}" (${t('page')} ${esc(e.page)})</div>`;
            }).join('');
            
            const msgId = 'msg-' + Date.now();
            chatMessages.insertAdjacentHTML('beforeend', `
                <div class="msg-bot ${langClass}" id="${msgId}">
                    <div class="chat-answer-text" style="margin-bottom: 8px;">${esc(data.answer)}</div>
                    ${quotes}
                    <div style="display:flex; gap:8px; margin-top:8px;">
                        <button class="tts-btn" onclick="speakText(this.closest('.msg-bot').querySelector('.chat-answer-text').innerText, this)">
                            <span class="material-symbols-rounded" style="font-size:18px;">volume_up</span>
                        </button>
                        <button class="copy-btn" onclick="navigator.clipboard.writeText(this.closest('.msg-bot').querySelector('.chat-answer-text').innerText); showToast('Copied to clipboard', 'success');">
                            <span class="material-symbols-rounded" style="font-size:18px;">content_copy</span>
                        </button>
                    </div>
                </div>`);
        }
    } catch (err) {
        document.getElementById(loadingId)?.remove();
        chatMessages.insertAdjacentHTML('beforeend', `<div class="msg-bot" style="color: var(--rose);">${t('failed')}</div>`);
    }
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ---------- renderChatIntro ----------
function renderChatIntro() {
    const langClassMap = { 'Telugu': 'te-text', 'Hindi': 'hi-text', 'Tamil': 'ta-text', 'Kannada': 'kn-text' };
    const langClass = langClassMap[currentLanguage] || '';
    
    chatInput.placeholder = t('chatPlaceholder');
    const chips = (T[currentLanguage] || T.English).starters.map(q =>
        `<button type="button" class="starter-chip" data-q="${esc(q)}" style="background:var(--gold-glow);color:var(--gold);border:1px solid rgba(221,187,67,0.3);border-radius:999px;padding:8px 14px;cursor:pointer;font:inherit;font-size:0.85rem;margin-right:8px;margin-bottom:8px;transition:all 0.2s;">${esc(q)}</button>`).join('');
    
    chatMessages.innerHTML = `<div class="msg-bot ${langClass}">${esc(t('chatGreeting'))}</div><div style="display:flex;flex-wrap:wrap;margin-top:16px;">${chips}</div>`;
    
    chatMessages.querySelectorAll('.starter-chip').forEach(b => {
        b.addEventListener('mouseover', () => b.style.background = 'rgba(221,187,67,0.3)');
        b.addEventListener('mouseout', () => b.style.background = 'var(--gold-glow)');
        b.addEventListener('click', () => { chatInput.value = b.dataset.q; sendChat(); });
    });
}

async function deleteEverything() {
    if (!confirm(t('deleteConfirm'))) return;
    try {
        const res = await fetch('/api/session', { method: 'DELETE' });
        if (!res.ok) throw new Error('delete failed');
        if (window.currentAudio) window.currentAudio.pause();
        
        // Clear local storage
        localStorage.removeItem('docmitra_history');
        localStorage.removeItem('docmitra_lang');
        localStorage.removeItem('docmitra_simple');
        
        showToast(t('deleted'), 'success');
        setTimeout(() => window.location.reload(), 1500);
    } catch (e) {
        showToast(t('deleteFail'), 'error');
    }
}

function initChat() {
    console.log("chat.js loaded");
    
    if (typeof showView === 'undefined' || typeof t === 'undefined') {
        console.warn("app.js not loaded yet. Retrying in 100ms...");
        setTimeout(initChat, 100);
        return;
    }

    const chatSend = document.getElementById('chat-send');
    if (chatSend) chatSend.addEventListener('click', sendChat);
    
    const chatInputEl = document.getElementById('chat-input');
    if (chatInputEl) chatInputEl.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendChat(); });

    const micBtn = document.getElementById('mic-btn');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR && micBtn) {
        const recognition = new SR();
        recognition.continuous = false;
        recognition.interimResults = true;
        let listening = false;

        micBtn.addEventListener('click', () => {
            if (listening) { recognition.stop(); return; }
            recognition.lang = currentTTSLang;
            try { recognition.start(); } catch (e) { /* already starting */ }
        });
        recognition.onstart = () => { listening = true; micBtn.classList.add('mic-active'); };
        recognition.onresult = (event) => {
            let text = '';
            for (let i = 0; i < event.results.length; i++) text += event.results[i][0].transcript;
            if(chatInputEl) chatInputEl.value = text;
        };
        recognition.onerror = (e) => { if (e.error !== 'aborted' && chatInputEl) chatInputEl.placeholder = t('micError'); };
        recognition.onend = () => { listening = false; micBtn.classList.remove('mic-active'); if(chatInputEl) chatInputEl.focus(); };
    } else if (micBtn) {
        micBtn.style.display = 'none';
    }

    document.querySelectorAll('[data-delete-all]').forEach(el =>
        el.addEventListener('click', (e) => { e.preventDefault(); deleteEverything(); }));
    
    const navSet = document.getElementById('nav-settings');
    if(navSet) navSet.addEventListener('click', (e) => { e.preventDefault(); showView('settings'); });
    
    const navWs = document.getElementById('nav-workspace');
    if(navWs) navWs.addEventListener('click', (e) => { e.preventDefault(); showView('home'); });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChat);
} else {
    initChat();
}